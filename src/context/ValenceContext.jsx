import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MARKET_API_CONFIG } from '../config/apiConfig';
import {
  getLiveSimplePrices,
  getMarketCoins,
  getTrendingCoinIds,
} from '../services/coingeckoService';
import { SAMPLE_MARKET_COINS } from '../data/fallbackMarketData';

const ValenceContext = createContext(null);

const INITIAL_DEMO_PORTFOLIO = {
  usdBalance: 12450.0,
  holdings: {
    bitcoin: { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', quantity: 0.145, avgBuyPrice: 44500 },
    ethereum: { id: 'ethereum', symbol: 'eth', name: 'Ethereum', quantity: 1.85, avgBuyPrice: 1480 },
    solana: { id: 'solana', symbol: 'sol', name: 'Solana', quantity: 16.5, avgBuyPrice: 55.2 },
    cardano: { id: 'cardano', symbol: 'ada', name: 'Cardano', quantity: 1850, avgBuyPrice: 0.42 },
    chainlink: { id: 'chainlink', symbol: 'link', name: 'Chainlink', quantity: 62, avgBuyPrice: 13.1 },
  },
  orders: [
    {
      id: 'ord-demo-1',
      side: 'buy',
      coinId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      quantity: 0.045,
      price: 46800,
      total: 2106.0,
      timestamp: Date.now() - 1000 * 60 * 60 * 18,
      status: 'Simulated',
    },
    {
      id: 'ord-demo-2',
      side: 'buy',
      coinId: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      quantity: 6.5,
      price: 58.4,
      total: 379.6,
      timestamp: Date.now() - 1000 * 60 * 60 * 5,
      status: 'Simulated',
    },
  ],
};

const INITIAL_SECURITY = {
  twoFactorEnabled: false,
  loginAlerts: true,
  antiPhishingCode: 'VALENCE-HCI',
  withdrawalConfirmation: true,
  sessions: [
    {
      id: 'sess-1',
      device: 'Chrome on Windows 11',
      location: 'Lahore, PK (Demo Session)',
      lastActive: 'Active now',
      current: true,
    },
    {
      id: 'sess-2',
      device: 'Valence Mobile Web',
      location: 'Lahore, PK (Simulated)',
      lastActive: '2 days ago',
      current: false,
    },
  ],
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function ValenceProvider({ children }) {
  const [coins, setCoins] = useState([]);
  const [trendingIds, setTrendingIds] = useState([]);
  const [priceTicks, setPriceTicks] = useState({});
  const [liveAutoRefresh, setLiveAutoRefresh] = useState(true);
  const [marketStatus, setMarketStatus] = useState({
    isLoading: true,
    isRefreshing: false,
    source: 'loading',
    fetchedAt: null,
    providerUpdatedAt: null,
    isCached: false,
    isSampleFallback: false,
    hasApiKey: MARKET_API_CONFIG.hasApiKey,
    pollIntervalMs: MARKET_API_CONFIG.livePollIntervalMs,
    error: null,
  });

  const coinsRef = useRef([]);
  const prevPricesRef = useRef({});
  const trendingIdsRef = useRef([]);
  const lastTrendingFetchRef = useRef(0);
  const lastFullMarketsFetchRef = useRef(0);

  const [portfolio, setPortfolio] = useState(() =>
    loadJson('valence_demo_portfolio_v1', INITIAL_DEMO_PORTFOLIO)
  );
  const [user, setUser] = useState(() => loadJson('valence_demo_user_v1', null));
  const [security, setSecurity] = useState(() =>
    loadJson('valence_demo_security_v1', INITIAL_SECURITY)
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem('valence_demo_portfolio_v1', JSON.stringify(portfolio));
    } catch {
      // Ignore storage errors
    }
  }, [portfolio]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('valence_demo_user_v1', JSON.stringify(user));
      } else {
        localStorage.removeItem('valence_demo_user_v1');
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('valence_demo_security_v1', JSON.stringify(security));
    } catch {
      // Ignore storage errors
    }
  }, [security]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, description, type = 'info' }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const applyTickHighlights = useCallback((nextCoins) => {
    const ticks = {};
    const nextPriceMap = {};
    nextCoins.forEach((c) => {
      const prev = prevPricesRef.current[c.id];
      if (typeof prev === 'number' && typeof c.current_price === 'number') {
        if (c.current_price > prev) ticks[c.id] = 'up';
        else if (c.current_price < prev) ticks[c.id] = 'down';
      }
      nextPriceMap[c.id] = c.current_price;
    });
    prevPricesRef.current = nextPriceMap;

    if (Object.keys(ticks).length > 0) {
      setPriceTicks(ticks);
      setTimeout(() => setPriceTicks({}), 1600);
    }
  }, []);

  const refreshMarkets = useCallback(
    async (forceRefresh = false, { silent = false } = {}) => {
      setMarketStatus((prev) => ({
        ...prev,
        isLoading: coinsRef.current.length === 0,
        isRefreshing: true,
      }));

      const shouldFetchTrending =
        trendingIdsRef.current.length === 0 ||
        Date.now() - lastTrendingFetchRef.current > 5 * 60 * 1000;

      const [marketsRes, trendingRes] = await Promise.all([
        getMarketCoins({ perPage: 50, forceRefresh }),
        shouldFetchTrending
          ? getTrendingCoinIds({ forceRefresh: false })
          : Promise.resolve({ data: trendingIdsRef.current }),
      ]);

      if (shouldFetchTrending && trendingRes?.data) {
        lastTrendingFetchRef.current = Date.now();
        trendingIdsRef.current = trendingRes.data;
        setTrendingIds(trendingRes.data);
      }

      let nextCoins = marketsRes.data || SAMPLE_MARKET_COINS;

      // Also sync /simple/price with precision=full so CDN-cached /coins/markets never overwrites fresher ticks
      if (!marketsRes.isSampleFallback && nextCoins.length > 0) {
        const fastRes = await getLiveSimplePrices(nextCoins.map((c) => c.id));
        if (fastRes.data) {
          nextCoins = nextCoins.map((coin) => {
            const live = fastRes.data[coin.id];
            if (!live || typeof live.usd !== 'number') return coin;
            return {
              ...coin,
              current_price: live.usd,
              price_change_percentage_24h:
                typeof live.usd_24h_change === 'number'
                  ? live.usd_24h_change
                  : coin.price_change_percentage_24h,
              total_volume:
                typeof live.usd_24h_vol === 'number' ? live.usd_24h_vol : coin.total_volume,
              market_cap:
                typeof live.usd_market_cap === 'number' ? live.usd_market_cap : coin.market_cap,
              last_updated: live.last_updated_at
                ? new Date(live.last_updated_at * 1000).toISOString()
                : coin.last_updated,
            };
          });
        }
      }

      coinsRef.current = nextCoins;
      lastFullMarketsFetchRef.current = Date.now();
      applyTickHighlights(nextCoins);
      setCoins(nextCoins);

      const newestProviderTs = nextCoins[0]?.last_updated
        ? new Date(nextCoins[0].last_updated).getTime()
        : null;

      setMarketStatus({
        isLoading: false,
        isRefreshing: false,
        source: marketsRes.source,
        fetchedAt: marketsRes.fetchedAt,
        providerUpdatedAt: newestProviderTs,
        isCached: marketsRes.isCached,
        isSampleFallback: marketsRes.isSampleFallback,
        hasApiKey: MARKET_API_CONFIG.hasApiKey,
        pollIntervalMs: MARKET_API_CONFIG.livePollIntervalMs,
        error: marketsRes.error,
      });

      if (forceRefresh && !silent) {
        notify({
          title: marketsRes.isSampleFallback
            ? 'Showing Offline Reference Data'
            : 'Live Market Prices Updated',
          description: marketsRes.isSampleFallback
            ? 'CoinGecko API did not respond; fallback reference values are active.'
            : `Synced latest USD rates from CoinGecko (${marketsRes.source}).`,
          type: marketsRes.isSampleFallback ? 'warning' : 'success',
        });
      }
    },
    [applyTickHighlights, notify]
  );

  const syncFastSimplePrices = useCallback(async () => {
    const currentCoins = coinsRef.current;
    if (!currentCoins.length) {
      await refreshMarkets(true, { silent: true });
      return;
    }

    // Periodically run a full /coins/markets refresh for sparklines, 24h high/low, and ranks
    if (Date.now() - lastFullMarketsFetchRef.current >= MARKET_API_CONFIG.fullMarketsIntervalMs) {
      await refreshMarkets(true, { silent: true });
      return;
    }

    setMarketStatus((prev) => ({ ...prev, isRefreshing: true }));
    const ids = currentCoins.map((c) => c.id);
    const res = await getLiveSimplePrices(ids);

    if (!res.data) {
      setMarketStatus((prev) => ({
        ...prev,
        isRefreshing: false,
        error: res.error || prev.error,
      }));
      return;
    }

    let latestProviderUnix = 0;
    const merged = currentCoins.map((coin) => {
      const live = res.data[coin.id];
      if (!live || typeof live.usd !== 'number') return coin;
      if (live.last_updated_at && live.last_updated_at > latestProviderUnix) {
        latestProviderUnix = live.last_updated_at;
      }
      return {
        ...coin,
        current_price: live.usd,
        price_change_percentage_24h:
          typeof live.usd_24h_change === 'number'
            ? live.usd_24h_change
            : coin.price_change_percentage_24h,
        total_volume:
          typeof live.usd_24h_vol === 'number' ? live.usd_24h_vol : coin.total_volume,
        market_cap:
          typeof live.usd_market_cap === 'number' ? live.usd_market_cap : coin.market_cap,
      };
    });

    coinsRef.current = merged;
    applyTickHighlights(merged);
    setCoins(merged);
    setMarketStatus((prev) => ({
      ...prev,
      isRefreshing: false,
      source: 'live',
      fetchedAt: res.fetchedAt,
      providerUpdatedAt: latestProviderUnix ? latestProviderUnix * 1000 : prev.providerUpdatedAt,
      isCached: false,
      isSampleFallback: false,
      error: null,
    }));
  }, [applyTickHighlights, refreshMarkets]);

  // Initial fresh fetch + 10s live polling loop when tab is visible
  useEffect(() => {
    refreshMarkets(true, { silent: true });

    if (!liveAutoRefresh) return undefined;

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncFastSimplePrices();
      }
    }, MARKET_API_CONFIG.livePollIntervalMs);

    return () => clearInterval(intervalId);
  }, [liveAutoRefresh, refreshMarkets, syncFastSimplePrices]);

  const executeSimulatedOrder = useCallback(
    ({ side, coin, quantity, price }) => {
      const qty = Number(quantity);
      const unitPrice = Number(price);
      if (!coin || !qty || qty <= 0 || !unitPrice || unitPrice <= 0) {
        return { ok: false, message: 'Enter a valid order amount.' };
      }

      const total = qty * unitPrice;

      if (side === 'buy') {
        if (total > portfolio.usdBalance) {
          return {
            ok: false,
            message: `Insufficient simulated USD balance ($${portfolio.usdBalance.toFixed(2)} available).`,
          };
        }

        setPortfolio((prev) => {
          const existing = prev.holdings[coin.id];
          const prevQty = existing ? existing.quantity : 0;
          const prevAvg = existing ? existing.avgBuyPrice : unitPrice;
          const nextQty = prevQty + qty;
          const nextAvg = (prevQty * prevAvg + total) / nextQty;

          return {
            usdBalance: Number((prev.usdBalance - total).toFixed(2)),
            holdings: {
              ...prev.holdings,
              [coin.id]: {
                id: coin.id,
                symbol: coin.symbol,
                name: coin.name,
                quantity: Number(nextQty.toFixed(8)),
                avgBuyPrice: Number(nextAvg.toFixed(4)),
              },
            },
            orders: [
              {
                id: `ord-${Date.now()}`,
                side: 'buy',
                coinId: coin.id,
                symbol: coin.symbol.toUpperCase(),
                name: coin.name,
                quantity: qty,
                price: unitPrice,
                total,
                timestamp: Date.now(),
                status: 'Simulated',
              },
              ...prev.orders,
            ].slice(0, 20),
          };
        });

        notify({
          title: `Simulated Buy Confirmed`,
          description: `Bought ${qty} ${coin.symbol.toUpperCase()} for $${total.toFixed(2)} in demo mode.`,
          type: 'success',
        });

        return { ok: true };
      }

      const existing = portfolio.holdings[coin.id];
      const ownedQty = existing ? existing.quantity : 0;
      if (qty > ownedQty + 1e-8) {
        return {
          ok: false,
          message: `Insufficient ${coin.symbol.toUpperCase()} holding (${ownedQty} available).`,
        };
      }

      setPortfolio((prev) => {
        const currentHolding = prev.holdings[coin.id];
        const remaining = Number((currentHolding.quantity - qty).toFixed(8));
        const nextHoldings = { ...prev.holdings };
        if (remaining <= 0.000001) {
          delete nextHoldings[coin.id];
        } else {
          nextHoldings[coin.id] = {
            ...currentHolding,
            quantity: remaining,
          };
        }

        return {
          usdBalance: Number((prev.usdBalance + total).toFixed(2)),
          holdings: nextHoldings,
          orders: [
            {
              id: `ord-${Date.now()}`,
              side: 'sell',
              coinId: coin.id,
              symbol: coin.symbol.toUpperCase(),
              name: coin.name,
              quantity: qty,
              price: unitPrice,
              total,
              timestamp: Date.now(),
              status: 'Simulated',
            },
            ...prev.orders,
          ].slice(0, 20),
        };
      });

      notify({
        title: `Simulated Sell Confirmed`,
        description: `Sold ${qty} ${coin.symbol.toUpperCase()} for $${total.toFixed(2)} in demo mode.`,
        type: 'success',
      });

      return { ok: true };
    },
    [notify, portfolio.holdings, portfolio.usdBalance]
  );

  const resetDemoPortfolio = useCallback(() => {
    setPortfolio(INITIAL_DEMO_PORTFOLIO);
    notify({
      title: 'Demo Wallet Reset',
      description: 'Restored initial HCI prototype holdings and $12,450.00 simulated USD balance.',
      type: 'info',
    });
  }, [notify]);

  const signInDemoUser = useCallback(
    ({ name, email }) => {
      const nextUser = {
        name: name || email.split('@')[0],
        email,
        signedInAt: Date.now(),
      };
      setUser(nextUser);
      notify({
        title: 'Demo Session Started',
        description: `Signed in as ${nextUser.name} (frontend prototype session).`,
        type: 'success',
      });
    },
    [notify]
  );

  const signOutDemoUser = useCallback(() => {
    setUser(null);
    notify({
      title: 'Signed Out',
      description: 'Your demo session has ended.',
      type: 'info',
    });
  }, [notify]);

  const value = useMemo(
    () => ({
      coins,
      trendingIds,
      priceTicks,
      liveAutoRefresh,
      setLiveAutoRefresh,
      marketStatus,
      refreshMarkets,
      portfolio,
      executeSimulatedOrder,
      resetDemoPortfolio,
      user,
      signInDemoUser,
      signOutDemoUser,
      security,
      setSecurity,
      toasts,
      notify,
      dismissToast,
    }),
    [
      coins,
      trendingIds,
      priceTicks,
      liveAutoRefresh,
      marketStatus,
      refreshMarkets,
      portfolio,
      executeSimulatedOrder,
      resetDemoPortfolio,
      user,
      signInDemoUser,
      signOutDemoUser,
      security,
      toasts,
      notify,
      dismissToast,
    ]
  );

  return <ValenceContext.Provider value={value}>{children}</ValenceContext.Provider>;
}

export function useValence() {
  const ctx = useContext(ValenceContext);
  if (!ctx) {
    throw new Error('useValence must be used inside ValenceProvider');
  }
  return ctx;
}

import { MARKET_API_CONFIG, getProviderHeaders } from '../config/apiConfig';
import {
  SAMPLE_MARKET_COINS,
  SAMPLE_TRENDING_IDS,
  buildSampleChart,
} from '../data/fallbackMarketData';

const STORAGE_PREFIX = 'valence_cg_cache_v2_';
const memoryCache = new Map();
const inFlightRequests = new Map();

function readStorage(key) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStorage(key, entry) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota errors in private browsing modes
  }
}

function getCachedEntry(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  const stored = readStorage(key);
  if (stored) {
    memoryCache.set(key, stored);
  }
  return stored;
}

function setCachedEntry(key, data) {
  const entry = {
    data,
    fetchedAt: Date.now(),
  };
  memoryCache.set(key, entry);
  writeStorage(key, entry);
  return entry;
}

function isEntryFresh(entry, ttlMs) {
  if (!entry || !entry.fetchedAt) return false;
  return Date.now() - entry.fetchedAt < ttlMs;
}

async function fetchJsonWithTimeout(path, params = {}) {
  const url = new URL(`${MARKET_API_CONFIG.baseUrl}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MARKET_API_CONFIG.timeoutMs);

  try {
    const response = await fetch(url.toString(), {
      headers: getProviderHeaders(),
      cache: 'no-store',
      signal: controller.signal,
    });

    if (response.status === 429) {
      const error = new Error('CoinGecko rate limit reached. Showing cached prices.');
      error.code = 'RATE_LIMIT';
      throw error;
    }

    if (!response.ok) {
      const error = new Error(`Market API responded with status ${response.status}`);
      error.code = 'HTTP_ERROR';
      throw error;
    }

    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Market API request timed out.');
      timeoutErr.code = 'TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function requestWithCache({ cacheKey, ttlMs, forceRefresh = false, fetcher }) {
  const cached = getCachedEntry(cacheKey);

  if (!forceRefresh && isEntryFresh(cached, ttlMs)) {
    return {
      data: cached.data,
      source: 'cache',
      fetchedAt: cached.fetchedAt,
      isCached: true,
      isSampleFallback: false,
      error: null,
    };
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const requestPromise = (async () => {
    try {
      const freshData = await fetcher();
      const saved = setCachedEntry(cacheKey, freshData);
      return {
        data: saved.data,
        source: 'live',
        fetchedAt: saved.fetchedAt,
        isCached: false,
        isSampleFallback: false,
        error: null,
      };
    } catch (err) {
      if (cached?.data) {
        return {
          data: cached.data,
          source: 'stale-cache',
          fetchedAt: cached.fetchedAt,
          isCached: true,
          isSampleFallback: false,
          error: err.message || 'Unable to refresh live prices; showing last cached snapshot.',
        };
      }
      throw err;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

/**
 * Fetch top USD cryptocurrency markets with 7d sparklines.
 */
export async function getMarketCoins({ perPage = 40, forceRefresh = false } = {}) {
  const cacheKey = `markets_usd_${perPage}`;

  try {
    return await requestWithCache({
      cacheKey,
      ttlMs: MARKET_API_CONFIG.cacheTtlMs.markets,
      forceRefresh,
      fetcher: () =>
        fetchJsonWithTimeout(MARKET_API_CONFIG.endpoints.markets, {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: perPage,
          page: 1,
          sparkline: 'true',
          price_change_percentage: '24h',
        }),
    });
  } catch (err) {
    return {
      data: SAMPLE_MARKET_COINS,
      source: 'sample',
      fetchedAt: null,
      isCached: false,
      isSampleFallback: true,
      error:
        err.message ||
        'Live CoinGecko API is temporarily unavailable. Displaying clearly labeled HCI reference sample prices.',
    };
  }
}

/**
 * Fetch CoinGecko trending coins list.
 */
export async function getTrendingCoinIds({ forceRefresh = false } = {}) {
  const cacheKey = 'trending_coins';

  try {
    const result = await requestWithCache({
      cacheKey,
      ttlMs: MARKET_API_CONFIG.cacheTtlMs.trending,
      forceRefresh,
      fetcher: async () => {
        const json = await fetchJsonWithTimeout(MARKET_API_CONFIG.endpoints.trending);
        return (json?.coins || []).map((entry) => entry?.item?.id).filter(Boolean);
      },
    });
    return result;
  } catch {
    return {
      data: SAMPLE_TRENDING_IDS,
      source: 'sample',
      fetchedAt: null,
      isCached: false,
      isSampleFallback: true,
      error: null,
    };
  }
}

/**
 * Fetch detailed metadata for a single coin (/coins/{id}).
 */
export async function getCoinDetails(coinId, { forceRefresh = false } = {}) {
  const cacheKey = `coin_detail_${coinId}`;

  try {
    return await requestWithCache({
      cacheKey,
      ttlMs: MARKET_API_CONFIG.cacheTtlMs.coinDetail,
      forceRefresh,
      fetcher: () =>
        fetchJsonWithTimeout(MARKET_API_CONFIG.endpoints.coinDetail(coinId), {
          localization: 'false',
          tickers: 'false',
          market_data: 'true',
          community_data: 'false',
          developer_data: 'false',
          sparkline: 'true',
        }),
    });
  } catch (err) {
    const fallbackCoin =
      SAMPLE_MARKET_COINS.find((c) => c.id === coinId) || SAMPLE_MARKET_COINS[0];
    return {
      data: {
        id: fallbackCoin.id,
        symbol: fallbackCoin.symbol,
        name: fallbackCoin.name,
        description: {
          en: `${fallbackCoin.name} (${fallbackCoin.symbol.toUpperCase()}) reference profile shown while live CoinGecko details are unavailable.`,
        },
        market_cap_rank: fallbackCoin.market_cap_rank,
        market_data: {
          current_price: { usd: fallbackCoin.current_price },
          high_24h: { usd: fallbackCoin.high_24h },
          low_24h: { usd: fallbackCoin.low_24h },
          market_cap: { usd: fallbackCoin.market_cap },
          total_volume: { usd: fallbackCoin.total_volume },
          price_change_percentage_24h: fallbackCoin.price_change_percentage_24h,
          circulating_supply: fallbackCoin.circulating_supply,
          total_supply: fallbackCoin.total_supply,
          ath: { usd: fallbackCoin.ath },
        },
      },
      source: 'sample',
      fetchedAt: null,
      isCached: false,
      isSampleFallback: true,
      error: err.message || 'Could not load live coin details.',
    };
  }
}

/**
 * Fetch lightweight live USD prices + 24h changes for existing coins via /simple/price.
 */
export async function getLiveSimplePrices(coinIds = []) {
  if (!coinIds.length) {
    return { data: null, source: 'cache', fetchedAt: Date.now(), error: null };
  }

  try {
    const data = await fetchJsonWithTimeout(MARKET_API_CONFIG.endpoints.simplePrice, {
      ids: coinIds.join(','),
      vs_currencies: 'usd',
      include_market_cap: 'true',
      include_24hr_vol: 'true',
      include_24hr_change: 'true',
      include_last_updated_at: 'true',
      precision: 'full',
    });

    return {
      data,
      source: 'live',
      fetchedAt: Date.now(),
      isCached: false,
      isSampleFallback: false,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      source: 'error',
      fetchedAt: null,
      isCached: true,
      isSampleFallback: false,
      error: err.message || 'Could not sync live tick.',
    };
  }
}

/**
 * Fetch historical price series (/coins/{id}/market_chart) for Recharts.
 */
export async function getCoinMarketChart(
  coinId,
  { days = 1, fallbackBasePrice = 67240, forceRefresh = false } = {}
) {
  const cacheKey = `coin_chart_${coinId}_${days}`;

  try {
    return await requestWithCache({
      cacheKey,
      ttlMs: MARKET_API_CONFIG.cacheTtlMs.marketChart,
      forceRefresh,
      fetcher: async () => {
        const json = await fetchJsonWithTimeout(
          MARKET_API_CONFIG.endpoints.marketChart(coinId),
          {
            vs_currency: 'usd',
            days: String(days),
          }
        );
        return json?.prices || [];
      },
    });
  } catch (err) {
    return {
      data: buildSampleChart(fallbackBasePrice, Number(days) || 1),
      source: 'sample',
      fetchedAt: null,
      isCached: false,
      isSampleFallback: true,
      error: err.message || 'Live chart history unavailable; showing reference curve.',
    };
  }
}

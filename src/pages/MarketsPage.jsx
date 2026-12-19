import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Search, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useValence } from '../context/ValenceContext';
import MarketStatusBanner from '../components/MarketStatusBanner';
import MarketTable from '../components/MarketTable';
import LoadingSkeleton from '../components/LoadingSkeleton';
import CoinDetailModal from '../components/CoinDetailModal';
import { formatCurrency } from '../utils/formatters';

const CATEGORIES = [
  { id: 'all', label: 'All Markets', icon: null },
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'gainers', label: 'Gainers', icon: TrendingUp },
  { id: 'losers', label: 'Losers', icon: TrendingDown },
];

export default function MarketsPage() {
  const { coins, trendingIds, marketStatus, refreshMarkets } = useValence();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortConfig, setSortConfig] = useState({
    key: 'market_cap',
    direction: 'desc',
  });
  const [selectedCoin, setSelectedCoin] = useState(null);

  // Open detail modal automatically when linked via /markets?coin=bitcoin
  useEffect(() => {
    const paramId = searchParams.get('coin');
    if (paramId && coins.length > 0) {
      const found = coins.find((c) => c.id === paramId);
      if (found) setSelectedCoin(found);
    }
  }, [searchParams, coins]);

  function handleSelectCoin(coin) {
    setSelectedCoin(coin);
    setSearchParams({ coin: coin.id }, { replace: true });
  }

  function handleCloseModal() {
    setSelectedCoin(null);
    if (searchParams.has('coin')) {
      setSearchParams({}, { replace: true });
    }
  }

  function handleSort(key) {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'desc' ? 'asc' : 'desc' };
      }
      return { key, direction: 'desc' };
    });
  }

  const filteredCoins = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = coins.filter((coin) => {
      const matchesQuery =
        !normalizedQuery ||
        coin.name.toLowerCase().includes(normalizedQuery) ||
        coin.symbol.toLowerCase().includes(normalizedQuery);

      if (!matchesQuery) return false;

      if (category === 'trending') {
        return trendingIds.includes(coin.id) || (coin.market_cap_rank && coin.market_cap_rank <= 5);
      }
      if (category === 'gainers') {
        return (coin.price_change_percentage_24h ?? 0) >= 0;
      }
      if (category === 'losers') {
        return (coin.price_change_percentage_24h ?? 0) < 0;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA = Number(a[sortConfig.key] ?? 0);
      const valB = Number(b[sortConfig.key] ?? 0);
      return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
    });
  }, [coins, query, category, trendingIds, sortConfig]);

  const marketSummary = useMemo(() => {
    if (!coins.length) return null;
    const totalCap = coins.reduce((acc, c) => acc + (c.market_cap || 0), 0);
    const totalVol = coins.reduce((acc, c) => acc + (c.total_volume || 0), 0);
    const topGainer = [...coins].sort(
      (a, b) => (b.price_change_percentage_24h ?? -999) - (a.price_change_percentage_24h ?? -999)
    )[0];
    return { totalCap, totalVol, topGainer };
  }, [coins]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
            Cryptocurrency Markets
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F5F1F2] sm:text-4xl">
            Explore Live Market Data
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A49AA0]">
            Compare USD prices, 24-hour signed performance, market cap, and 7-day sparklines. Click
            any coin to inspect historical price trends and details.
          </p>
        </div>
      </div>

      {/* Quick Market Summary Cards */}
      {marketSummary && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="valence-card p-4">
            <p className="text-xs text-[#A49AA0]">Tracked Market Cap</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#F5F1F2] tabular-nums">
              {formatCurrency(marketSummary.totalCap, { compact: true })}
            </p>
          </div>
          <div className="valence-card p-4">
            <p className="text-xs text-[#A49AA0]">24h Global Volume (Top {coins.length})</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#F5F1F2] tabular-nums">
              {formatCurrency(marketSummary.totalVol, { compact: true })}
            </p>
          </div>
          <div className="valence-card p-4">
            <p className="text-xs text-[#A49AA0]">Top 24h Gainer</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#16C784] tabular-nums">
              {marketSummary.topGainer?.name} (+
              {(marketSummary.topGainer?.price_change_percentage_24h ?? 0).toFixed(2)}%)
            </p>
          </div>
        </div>
      )}

      {/* System Status & Refresh */}
      <div className="mt-6">
        <MarketStatusBanner marketStatus={marketStatus} onRefresh={refreshMarkets} />
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#E52B50] bg-[#C8103E] text-[#F5F1F2] shadow-sm'
                    : 'border-[#C8103E]/25 bg-[#10070B] text-[#A49AA0] hover:border-[#E52B50]/50 hover:text-[#F5F1F2]'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort Quick Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49AA0]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coin name or symbol..."
              aria-label="Search cryptocurrencies"
              className="valence-input pl-10 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A49AA0] hover:text-[#F5F1F2]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort markets"
            value={`${sortConfig.key}:${sortConfig.direction}`}
            onChange={(e) => {
              const [key, direction] = e.target.value.split(':');
              setSortConfig({ key, direction });
            }}
            className="valence-input w-full sm:w-48"
          >
            <option value="market_cap:desc">Market Cap (High → Low)</option>
            <option value="current_price:desc">Price (High → Low)</option>
            <option value="current_price:asc">Price (Low → High)</option>
            <option value="price_change_percentage_24h:desc">24h Change (Best)</option>
            <option value="price_change_percentage_24h:asc">24h Change (Worst)</option>
          </select>
        </div>
      </div>

      {/* Market Table */}
      <div className="mt-6">
        {marketStatus.isLoading && coins.length === 0 ? (
          <LoadingSkeleton variant="table" count={8} />
        ) : (
          <MarketTable
            coins={filteredCoins}
            sortConfig={sortConfig}
            onSort={handleSort}
            onSelectCoin={handleSelectCoin}
          />
        )}
      </div>

      {/* Coin Details Modal */}
      <CoinDetailModal coin={selectedCoin} onClose={handleCloseModal} />
    </motion.div>
  );
}

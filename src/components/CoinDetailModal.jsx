import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { getCoinDetails } from '../services/coingeckoService';
import CoinIcon from './CoinIcon';
import PriceChangeBadge from './PriceChangeBadge';
import PriceChart from './PriceChart';
import { formatCompactNumber, formatCurrency } from '../utils/formatters';

function stripHtml(text = '') {
  return text.replace(/<[^>]*>/g, '').trim();
}

export default function CoinDetailModal({ coin, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!coin?.id) return undefined;
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      const res = await getCoinDetails(coin.id);
      if (!cancelled) {
        setDetail(res.data);
        setLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [coin?.id]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    if (coin) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
    return undefined;
  }, [coin, onClose]);

  const md = detail?.market_data;
  const price = md?.current_price?.usd ?? coin?.current_price;
  const high24 = md?.high_24h?.usd ?? coin?.high_24h;
  const low24 = md?.low_24h?.usd ?? coin?.low_24h;
  const ath = md?.ath?.usd ?? coin?.ath;
  const marketCap = md?.market_cap?.usd ?? coin?.market_cap;
  const volume = md?.total_volume?.usd ?? coin?.total_volume;
  const circulating = md?.circulating_supply ?? coin?.circulating_supply;
  const change24h = md?.price_change_percentage_24h ?? coin?.price_change_percentage_24h;
  const rawDescription = stripHtml(detail?.description?.en || '');
  const summaryText = rawDescription
    ? rawDescription.split('. ').slice(0, 2).join('. ') + (rawDescription.includes('.') ? '.' : '')
    : '';

  return (
    <AnimatePresence>
      {coin && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${coin.name} details`}
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#C8103E]/35 bg-[#10070B] p-5 shadow-2xl sm:p-7"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C8103E]/20 pb-5">
              <div className="flex items-center gap-3.5">
                <CoinIcon src={coin.image} symbol={coin.symbol} name={coin.name} size="lg" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-2xl font-bold text-[#F5F1F2]">{coin.name}</h2>
                    <span className="rounded-lg border border-[#C8103E]/30 bg-[#570019]/30 px-2 py-0.5 font-mono text-xs uppercase text-[#F5F1F2]">
                      {coin.symbol}
                    </span>
                    <span className="text-xs text-[#A49AA0]">
                      Rank #{detail?.market_cap_rank || coin.market_cap_rank || '—'}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="font-mono text-2xl font-bold text-[#F5F1F2] tabular-nums">
                      {formatCurrency(price)}
                    </span>
                    <PriceChangeBadge value={change24h} showIcon size="sm" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  to={`/trade?coin=${encodeURIComponent(coin.id)}`}
                  className="valence-btn-primary"
                >
                  <span>Simulate Trade</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close coin modal"
                  className="rounded-xl border border-[#C8103E]/30 bg-[#080508] p-2.5 text-[#A49AA0] transition-colors hover:border-[#E52B50] hover:text-[#F5F1F2]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Historical Chart */}
            <div className="mt-5">
              <PriceChart coin={coin} height={260} />
            </div>

            {/* Key Metrics Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'Market Cap', value: formatCurrency(marketCap, { compact: true }) },
                { label: '24h Trading Volume', value: formatCurrency(volume, { compact: true }) },
                {
                  label: 'Circulating Supply',
                  value: circulating
                    ? `${formatCompactNumber(circulating)} ${coin.symbol?.toUpperCase()}`
                    : '—',
                },
                { label: '24h High', value: formatCurrency(high24) },
                { label: '24h Low', value: formatCurrency(low24) },
                { label: 'All-Time High', value: formatCurrency(ath) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#C8103E]/20 bg-[#080508]/75 p-3.5"
                >
                  <p className="text-xs text-[#A49AA0]">{stat.label}</p>
                  <p className="mt-1 font-mono text-sm font-bold text-[#F5F1F2] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Overview Description */}
            <div className="mt-5 rounded-xl border border-[#C8103E]/20 bg-[#14090E]/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E52B50]">
                About {coin.name}
              </p>
              {loading && !summaryText ? (
                <div className="mt-2 space-y-2">
                  <div className="h-3 w-full animate-pulse rounded bg-[#570019]/35" />
                  <div className="h-3 w-4/5 animate-pulse rounded bg-[#570019]/25" />
                </div>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-[#A49AA0]">
                  {summaryText ||
                    `${coin.name} (${coin.symbol?.toUpperCase()}) is tracked on VALENCE with live CoinGecko USD pricing and historical trend charts.`}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

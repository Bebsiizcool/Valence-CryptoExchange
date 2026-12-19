import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import CoinIcon from './CoinIcon';
import PriceChangeBadge from './PriceChangeBadge';
import SparklineChart from './SparklineChart';
import { formatCurrency } from '../utils/formatters';
import { useValence } from '../context/ValenceContext';

export default function CoinCard({ coin, index = 0 }) {
  const { priceTicks } = useValence();
  const change = coin.price_change_percentage_24h ?? 0;
  const isPositive = change >= 0;
  const tick = priceTicks[coin.id];
  const priceColor =
    tick === 'up' ? 'text-[#16C784]' : tick === 'down' ? 'text-[#EA3943]' : 'text-[#F5F1F2]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="valence-card-hover flex flex-col justify-between p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <CoinIcon src={coin.image} symbol={coin.symbol} name={coin.name} size="md" />
            <div>
              <h3 className="font-display text-base font-bold text-[#F5F1F2]">{coin.name}</h3>
              <span className="font-mono text-xs uppercase tracking-wider text-[#A49AA0]">
                {coin.symbol} / USD
              </span>
            </div>
          </div>
          <PriceChangeBadge value={change} showIcon size="xs" />
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-2">
          <span
            className={`font-mono text-2xl font-bold tracking-tight transition-colors duration-500 tabular-nums ${priceColor}`}
          >
            {formatCurrency(coin.current_price)}
          </span>
          <span className="text-[11px] font-medium text-[#A49AA0]">Rank #{coin.market_cap_rank || '—'}</span>
        </div>

        <div className="mt-4 rounded-xl border border-[#C8103E]/15 bg-[#080508]/60 px-2 py-1.5">
          <SparklineChart
            prices={coin.sparkline_in_7d?.price || []}
            isPositive={isPositive}
            height={52}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#C8103E]/15 pt-3.5 text-xs">
        <Link
          to={`/markets?coin=${encodeURIComponent(coin.id)}`}
          className="inline-flex items-center gap-1 font-semibold text-[#E52B50] transition-colors hover:text-[#F5F1F2]"
        >
          <span>View Market</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <Link
          to={`/trade?coin=${encodeURIComponent(coin.id)}`}
          className="rounded-lg border border-[#C8103E]/30 bg-[#570019]/25 px-2.5 py-1 font-medium text-[#F5F1F2] transition-colors hover:border-[#E52B50] hover:bg-[#C8103E]/30"
        >
          Simulate Trade
        </Link>
      </div>
    </motion.div>
  );
}

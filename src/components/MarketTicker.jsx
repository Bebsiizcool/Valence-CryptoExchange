import { Link } from 'react-router-dom';
import CoinIcon from './CoinIcon';
import PriceChangeBadge from './PriceChangeBadge';
import { formatCurrency } from '../utils/formatters';

const STABLECOIN_IDS = new Set([
  'tether',
  'usd-coin',
  'usds',
  'dai',
  'first-digital-usd',
  'ethena-usde',
  'figure-heloc',
]);

export default function MarketTicker({ coins = [], isSampleFallback = false }) {
  const movers = coins.filter((c) => !STABLECOIN_IDS.has(c.id));
  const tickerCoins = (movers.length >= 6 ? movers : coins).slice(0, 12);

  if (tickerCoins.length === 0) {
    return (
      <div className="border-y border-[#C8103E]/20 bg-[#10070B]/90 py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-hidden px-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-6 w-40 shrink-0 animate-pulse rounded-full bg-[#570019]/35" />
          ))}
        </div>
      </div>
    );
  }

  const loopItems = [...tickerCoins, ...tickerCoins];

  return (
    <div className="relative overflow-hidden border-y border-[#C8103E]/25 bg-[#0C0508]/95 py-2.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#080508] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#080508] to-transparent" />

      <div className="animate-valence-marquee items-center">
        {loopItems.map((coin, idx) => (
          <Link
            key={`${coin.id}-${idx}`}
            to={`/trade?coin=${encodeURIComponent(coin.id)}`}
            className="mx-3 flex shrink-0 items-center gap-2.5 rounded-full border border-[#C8103E]/18 bg-[#14090E]/80 px-3.5 py-1.5 transition-colors hover:border-[#E52B50]/60 hover:bg-[#570019]/30"
          >
            <CoinIcon src={coin.image} symbol={coin.symbol} name={coin.name} size="xs" />
            <span className="font-mono text-xs font-bold uppercase text-[#F5F1F2]">
              {coin.symbol}
            </span>
            <span className="font-mono text-xs text-[#F5F1F2] tabular-nums">
              {formatCurrency(coin.current_price)}
            </span>
            <PriceChangeBadge value={coin.price_change_percentage_24h} size="xs" />
            {isSampleFallback && idx === 0 && (
              <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                Sample
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

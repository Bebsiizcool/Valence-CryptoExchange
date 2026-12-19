import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import CoinIcon from './CoinIcon';
import InfoTooltip from './InfoTooltip';
import PriceChangeBadge from './PriceChangeBadge';
import SparklineChart from './SparklineChart';
import { formatCompactNumber, formatCurrency } from '../utils/formatters';
import { useValence } from '../context/ValenceContext';

function SortHeader({ label, sortKey, currentSort, onSort, tooltip }) {
  const active = currentSort.key === sortKey;
  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
          active ? 'text-[#F5F1F2]' : 'text-[#A49AA0] hover:text-[#F5F1F2]'
        }`}
      >
        <span>{label}</span>
        {active ? (
          currentSort.direction === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-[#E52B50]" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-[#E52B50]" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-60" />
        )}
      </button>
      {tooltip && <InfoTooltip term={label} explanation={tooltip} />}
    </div>
  );
}

export default function MarketTable({ coins = [], sortConfig, onSort, onSelectCoin }) {
  const { priceTicks } = useValence();

  if (coins.length === 0) {
    return (
      <div className="valence-card p-10 text-center">
        <p className="font-display text-base font-semibold text-[#F5F1F2]">
          No matching cryptocurrencies found
        </p>
        <p className="mt-1 text-sm text-[#A49AA0]">
          Try clearing your search query or switching back to the All Markets filter.
        </p>
      </div>
    );
  }

  return (
    <div className="valence-card overflow-hidden">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#C8103E]/20 bg-[#14090E]/80">
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                #
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                Asset
              </th>
              <th className="px-4 py-3.5 text-right">
                <SortHeader
                  label="Price"
                  sortKey="current_price"
                  currentSort={sortConfig}
                  onSort={onSort}
                />
              </th>
              <th className="px-4 py-3.5 text-right">
                <SortHeader
                  label="24h %"
                  sortKey="price_change_percentage_24h"
                  currentSort={sortConfig}
                  onSort={onSort}
                  tooltip="Percentage price movement over the past 24 hours. Green (+) indicates gain; Red (−) indicates decline."
                />
              </th>
              <th className="px-4 py-3.5 text-right">
                <SortHeader
                  label="Market Cap"
                  sortKey="market_cap"
                  currentSort={sortConfig}
                  onSort={onSort}
                  tooltip="Total USD value of all coins currently in circulation (Price × Circulating Supply)."
                />
              </th>
              <th className="hidden px-4 py-3.5 text-right xl:table-cell">
                <div className="inline-flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                  <span>24h Volume</span>
                  <InfoTooltip
                    term="24h Trading Volume"
                    explanation="Total dollar value of this coin traded across global markets in the last 24 hours."
                  />
                </div>
              </th>
              <th className="hidden px-4 py-3.5 text-right 2xl:table-cell">
                <div className="inline-flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                  <span>Circulating Supply</span>
                  <InfoTooltip
                    term="Circulating Supply"
                    explanation="Number of coins currently available and circulating in the public market."
                  />
                </div>
              </th>
              <th className="px-4 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                7D Trend
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#C8103E]/12">
            {coins.map((coin) => {
              const change = coin.price_change_percentage_24h;
              const tick = priceTicks[coin.id];
              const priceColor =
                tick === 'up'
                  ? 'text-[#16C784]'
                  : tick === 'down'
                    ? 'text-[#EA3943]'
                    : 'text-[#F5F1F2]';
              return (
                <tr
                  key={coin.id}
                  onClick={() => onSelectCoin(coin)}
                  className="cursor-pointer transition-colors hover:bg-[#570019]/18"
                >
                  <td className="px-5 py-4 font-mono text-xs text-[#A49AA0]">
                    {coin.market_cap_rank || '—'}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <CoinIcon src={coin.image} symbol={coin.symbol} name={coin.name} size="sm" />
                      <div>
                        <p className="font-semibold text-[#F5F1F2]">{coin.name}</p>
                        <p className="font-mono text-xs uppercase text-[#A49AA0]">{coin.symbol}</p>
                      </div>
                    </div>
                  </td>

                  <td
                    className={`px-4 py-4 text-right font-mono text-sm font-semibold transition-colors duration-500 tabular-nums ${priceColor}`}
                  >
                    {formatCurrency(coin.current_price)}
                  </td>

                  <td className="px-4 py-4 text-right">
                    <PriceChangeBadge value={change} showIcon size="xs" />
                  </td>

                  <td className="px-4 py-4 text-right font-mono text-sm text-[#F5F1F2] tabular-nums">
                    {formatCurrency(coin.market_cap, { compact: true })}
                  </td>

                  <td className="hidden px-4 py-4 text-right font-mono text-sm text-[#A49AA0] tabular-nums xl:table-cell">
                    {formatCurrency(coin.total_volume, { compact: true })}
                  </td>

                  <td className="hidden px-4 py-4 text-right font-mono text-xs text-[#A49AA0] tabular-nums 2xl:table-cell">
                    {coin.circulating_supply
                      ? `${formatCompactNumber(coin.circulating_supply)} ${coin.symbol?.toUpperCase()}`
                      : '—'}
                  </td>

                  <td className="w-32 px-4 py-2">
                    <SparklineChart
                      prices={coin.sparkline_in_7d?.price || []}
                      isPositive={(change ?? 0) >= 0}
                      height={38}
                    />
                  </td>

                  <td
                    className="px-5 py-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectCoin(coin)}
                        className="rounded-lg border border-[#C8103E]/30 px-2.5 py-1.5 text-xs font-medium text-[#F5F1F2] transition-colors hover:border-[#E52B50] hover:bg-[#570019]/30"
                      >
                        Details
                      </button>
                      <Link
                        to={`/trade?coin=${encodeURIComponent(coin.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#C8103E] px-2.5 py-1.5 text-xs font-semibold text-[#F5F1F2] transition-colors hover:bg-[#E52B50]"
                      >
                        <span>Trade</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-[#C8103E]/15 md:hidden">
        {coins.map((coin) => {
          const change = coin.price_change_percentage_24h ?? 0;
          return (
            <div
              key={coin.id}
              onClick={() => onSelectCoin(coin)}
              className="cursor-pointer space-y-3 p-4 transition-colors hover:bg-[#570019]/15"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CoinIcon src={coin.image} symbol={coin.symbol} name={coin.name} size="sm" />
                  <div>
                    <p className="font-semibold text-[#F5F1F2]">{coin.name}</p>
                    <p className="font-mono text-xs uppercase text-[#A49AA0]">
                      #{coin.market_cap_rank || '—'} • {coin.symbol}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-[#F5F1F2] tabular-nums">
                    {formatCurrency(coin.current_price)}
                  </p>
                  <div className="mt-1">
                    <PriceChangeBadge value={change} size="xs" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-xs text-[#A49AA0]">
                <span>MCap: {formatCurrency(coin.market_cap, { compact: true })}</span>
                <span>Vol: {formatCurrency(coin.total_volume, { compact: true })}</span>
                <Link
                  to={`/trade?coin=${encodeURIComponent(coin.id)}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#E52B50]"
                >
                  Trade →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

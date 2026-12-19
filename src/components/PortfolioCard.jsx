import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDownLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import PriceChangeBadge from './PriceChangeBadge';
import InfoTooltip from './InfoTooltip';
import { formatCurrency } from '../utils/formatters';

function PortfolioTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C8103E]/40 bg-[#12070B]/95 px-3 py-2 text-xs shadow-lg">
      <p className="text-[#A49AA0]">{item.day}</p>
      <p className="mt-0.5 font-mono text-sm font-bold text-[#F5F1F2] tabular-nums">
        {formatCurrency(item.value)}
      </p>
    </div>
  );
}

export default function PortfolioCard({
  totalValue,
  usdBalance,
  change24hPercent,
  change24hUsd,
  performanceSeries,
  onOpenDeposit,
  onOpenWithdraw,
  onResetDemo,
}) {
  const isPositive = change24hPercent >= 0;
  const strokeColor = isPositive ? '#16C784' : '#EA3943';

  return (
    <div className="valence-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A49AA0]">
            <span>Total Portfolio Balance</span>
            <InfoTooltip
              term="Simulated Portfolio Value"
              explanation="Calculated live by multiplying your demo coin holdings by CoinGecko USD prices, plus your simulated USD cash balance."
            />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h2 className="font-mono text-3xl font-bold tracking-tight text-[#F5F1F2] tabular-nums sm:text-4xl">
              {formatCurrency(totalValue)}
            </h2>
            <PriceChangeBadge value={change24hPercent} showIcon size="sm" />
          </div>
          <p className="mt-1.5 text-xs text-[#A49AA0]">
            24h estimate:{' '}
            <span
              className={`font-mono font-semibold ${
                change24hUsd >= 0 ? 'text-[#16C784]' : 'text-[#EA3943]'
              }`}
            >
              {change24hUsd >= 0 ? '+' : '−'}
              {formatCurrency(Math.abs(change24hUsd))}
            </span>{' '}
            • Simulated Cash: <span className="font-mono text-[#F5F1F2]">{formatCurrency(usdBalance)}</span>
          </p>
        </div>

        {/* Educational Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={onOpenDeposit} className="valence-btn-primary py-2">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Deposit</span>
          </button>
          <button type="button" onClick={onOpenWithdraw} className="valence-btn-secondary py-2">
            <ArrowUpRight className="h-4 w-4" />
            <span>Withdraw</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            title="Reset demo balances to initial prototype state"
            className="rounded-xl border border-[#C8103E]/25 bg-[#080508] p-2.5 text-[#A49AA0] transition-colors hover:border-[#E52B50] hover:text-[#F5F1F2]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 7-Day Portfolio Performance Curve */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs text-[#A49AA0]">
          <span>7-Day Simulated Portfolio Performance</span>
          <span className="font-mono text-[#F5F1F2]">USD Valuation</span>
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceSeries} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="valence-portfolio-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(200, 16, 62, 0.1)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: '#A49AA0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                orientation="right"
                tick={{ fill: '#A49AA0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={68}
                tickFormatter={(v) => formatCurrency(v, { compact: true })}
              />
              <Tooltip content={<PortfolioTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke={strokeColor}
                strokeWidth={2.2}
                fill="url(#valence-portfolio-grad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

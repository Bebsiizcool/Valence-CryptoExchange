import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getCoinMarketChart } from '../services/coingeckoService';
import { formatChartDate, formatCurrency } from '../utils/formatters';
import LoadingSkeleton from './LoadingSkeleton';
import PriceChangeBadge from './PriceChangeBadge';

export const TIMEFRAMES = [
  { id: '1H', label: '1H', days: 1, sliceMs: 60 * 60 * 1000 },
  { id: '4H', label: '4H', days: 1, sliceMs: 4 * 60 * 60 * 1000 },
  { id: '1D', label: '1D', days: 1, sliceMs: null },
  { id: '1W', label: '1W', days: 7, sliceMs: null },
  { id: '1M', label: '1M', days: 30, sliceMs: null },
];

function CustomChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C8103E]/45 bg-[#12070B]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
      <p className="text-[#A49AA0]">{point.fullDate}</p>
      <p className="mt-1 font-mono text-sm font-bold text-[#F5F1F2] tabular-nums">
        {formatCurrency(point.price)}
      </p>
    </div>
  );
}

export default function PriceChart({
  coin,
  timeframe: controlledTimeframe,
  onTimeframeChange,
  height = 320,
}) {
  const [internalTf, setInternalTf] = useState('1D');
  const activeTfId = controlledTimeframe || internalTf;
  const setTf = onTimeframeChange || setInternalTf;

  const [rawSeries, setRawSeries] = useState([]);
  const [chartMeta, setChartMeta] = useState({
    loading: true,
    isSampleFallback: false,
    error: null,
  });

  const activeTf = useMemo(
    () => TIMEFRAMES.find((t) => t.id === activeTfId) || TIMEFRAMES[2],
    [activeTfId]
  );

  useEffect(() => {
    if (!coin?.id) return undefined;
    let cancelled = false;

    async function loadChart() {
      setChartMeta((prev) => ({ ...prev, loading: true, error: null }));
      const res = await getCoinMarketChart(coin.id, {
        days: activeTf.days,
        fallbackBasePrice: coin.current_price || 100,
      });

      if (cancelled) return;
      setRawSeries(res.data || []);
      setChartMeta({
        loading: false,
        isSampleFallback: res.isSampleFallback,
        error: res.error,
      });
    }

    loadChart();
    return () => {
      cancelled = true;
    };
  }, [coin?.id, activeTf.days]);

  const chartData = useMemo(() => {
    if (!rawSeries.length) return [];

    let filtered = rawSeries;
    if (activeTf.sliceMs) {
      const latestTs = rawSeries[rawSeries.length - 1][0];
      const cutoff = latestTs - activeTf.sliceMs;
      const sliced = rawSeries.filter(([ts]) => ts >= cutoff);
      if (sliced.length >= 4) {
        filtered = sliced;
      }
    }

    const points = filtered.map(([ts, price]) => ({
      ts,
      price: Number(price),
      label: formatChartDate(ts, activeTf.days),
      fullDate: new Date(ts).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    // Keep the chart tip synced with the latest 15s live price tick
    if (typeof coin?.current_price === 'number' && points.length > 0) {
      const last = points[points.length - 1];
      if (Math.abs(last.price - coin.current_price) > 0) {
        const nowTs = Date.now();
        points.push({
          ts: nowTs,
          price: Number(coin.current_price),
          label: formatChartDate(nowTs, activeTf.days),
          fullDate: new Date(nowTs).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }
    }

    return points;
  }, [rawSeries, activeTf, coin?.current_price]);

  const periodDelta = useMemo(() => {
    if (chartData.length < 2) return coin?.price_change_percentage_24h ?? 0;
    const first = chartData[0].price;
    const last = chartData[chartData.length - 1].price;
    if (!first) return 0;
    return ((last - first) / first) * 100;
  }, [chartData, coin?.price_change_percentage_24h]);

  const isPositive = periodDelta >= 0;
  const strokeColor = isPositive ? '#16C784' : '#EA3943';
  const gradientId = `valence-chart-${coin?.id || 'coin'}-${activeTf.id}`;

  return (
    <div className="valence-card p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C8103E]/15 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-display text-lg font-bold text-[#F5F1F2]">
              {coin?.name || 'Bitcoin'} ({(coin?.symbol || 'btc').toUpperCase()} / USD)
            </span>
            <PriceChangeBadge value={periodDelta} showIcon size="xs" />
          </div>
          <p className="mt-1 text-xs text-[#A49AA0]">
            {chartMeta.isSampleFallback
              ? 'Reference sample curve (CoinGecko historical endpoint unavailable)'
              : `${activeTf.label} historical USD price trajectory via CoinGecko`}
          </p>
        </div>

        {/* Timeframe Selector */}
        <div
          role="group"
          aria-label="Chart timeframe selector"
          className="inline-flex rounded-xl border border-[#C8103E]/25 bg-[#080508] p-1"
        >
          {TIMEFRAMES.map((tf) => {
            const selected = tf.id === activeTf.id;
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTf(tf.id)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                  selected
                    ? 'bg-[#C8103E] text-[#F5F1F2] shadow-sm'
                    : 'text-[#A49AA0] hover:text-[#F5F1F2]'
                }`}
              >
                {tf.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-5">
        {chartMeta.loading ? (
          <LoadingSkeleton variant="chart" />
        ) : chartData.length < 2 ? (
          <div
            style={{ height }}
            className="flex items-center justify-center rounded-xl border border-dashed border-[#C8103E]/25 text-sm text-[#A49AA0]"
          >
            Not enough historical points for this timeframe.
          </div>
        ) : (
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(200, 16, 62, 0.1)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#A49AA0', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={34}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  orientation="right"
                  tick={{ fill: '#A49AA0', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={72}
                  tickFormatter={(val) => formatCurrency(val, { compact: val >= 10000 })}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={strokeColor}
                  strokeWidth={2.2}
                  fill={`url(#${gradientId})`}
                  activeDot={{ r: 5, fill: '#F5F1F2', stroke: strokeColor, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

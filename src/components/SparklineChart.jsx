import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';

export default function SparklineChart({ prices = [], isPositive = true, height = 48 }) {
  if (!prices || prices.length < 2) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-dashed border-[#C8103E]/20 text-[11px] text-[#A49AA0]"
      >
        No trend data
      </div>
    );
  }

  // Downsample long 168-point sparklines for snappy rendering
  const step = Math.max(1, Math.floor(prices.length / 28));
  const data = prices
    .filter((_, index) => index % step === 0 || index === prices.length - 1)
    .map((price, idx) => ({ idx, price: Number(price) }));

  const strokeColor = isPositive ? '#16C784' : '#EA3943';

  return (
    <div style={{ height }} className="w-full min-w-[90px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 2, bottom: 4, left: 2 }}>
          <YAxis domain={['dataMin', 'dataMax']} hide />
          <Line
            type="monotone"
            dataKey="price"
            stroke={strokeColor}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

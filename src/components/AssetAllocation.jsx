import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../utils/formatters';

const SLICE_COLORS = ['#C8103E', '#E52B50', '#16C784', '#F59E0B', '#8B5CF6', '#570019'];

function AllocationTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C8103E]/40 bg-[#12070B]/95 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-[#F5F1F2]">{item.name}</p>
      <p className="mt-0.5 font-mono text-[#A49AA0]">
        {formatCurrency(item.value)} ({item.percent.toFixed(1)}%)
      </p>
    </div>
  );
}

export default function AssetAllocation({ items = [] }) {
  return (
    <div className="valence-card flex flex-col justify-between p-6">
      <div>
        <h3 className="font-display text-lg font-bold text-[#F5F1F2]">Asset Allocation</h3>
        <p className="mt-1 text-xs text-[#A49AA0]">
          Distribution across simulated crypto assets & cash reserve
        </p>
      </div>

      <div className="my-4 h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={items}
              dataKey="value"
              nameKey="name"
              innerRadius={56}
              outerRadius={82}
              paddingAngle={3}
              stroke="#080508"
              strokeWidth={2}
            >
              {items.map((entry, idx) => (
                <Cell key={entry.name} fill={SLICE_COLORS[idx % SLICE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<AllocationTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2.5 border-t border-[#C8103E]/15 pt-4">
        {items.map((item, idx) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
              />
              <span className="font-medium text-[#F5F1F2]">{item.name}</span>
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="text-[#A49AA0]">{item.percent.toFixed(1)}%</span>
              <span className="font-semibold text-[#F5F1F2]">{formatCurrency(item.value)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

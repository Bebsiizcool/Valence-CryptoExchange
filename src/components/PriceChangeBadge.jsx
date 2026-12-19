import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatSignedPercent } from '../utils/formatters';

export default function PriceChangeBadge({ value, showIcon = false, size = 'sm', className = '' }) {
  const hasValue = value !== null && value !== undefined && !Number.isNaN(Number(value));
  const { text, isPositive, isZero } = formatSignedPercent(value);

  const colorClasses = !hasValue || isZero
    ? 'border-[#A49AA0]/25 bg-[#A49AA0]/10 text-[#A49AA0]'
    : isPositive
      ? 'border-[#16C784]/30 bg-[#16C784]/12 text-[#16C784]'
      : 'border-[#EA3943]/30 bg-[#EA3943]/12 text-[#EA3943]';

  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px]'
      : size === 'md'
        ? 'px-3 py-1 text-sm'
        : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-mono font-semibold tabular-nums ${colorClasses} ${sizeClasses} ${className}`}
    >
      {hasValue && showIcon &&
        !isZero &&
        (isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />)}
      <span>{hasValue ? text : '—'}</span>
    </span>
  );
}

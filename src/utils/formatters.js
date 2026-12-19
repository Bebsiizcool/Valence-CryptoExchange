/**
 * Formatting helpers with explicit +/- signs and accessible numeric readability.
 * Follows the HCI rule that price movements never rely on color alone.
 */

export function formatCurrency(value, options = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  const num = Number(value);
  const abs = Math.abs(num);

  let minimumFractionDigits = 2;
  let maximumFractionDigits = 2;

  if (options.compact) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(num);
  }

  if (abs > 0 && abs < 0.01) {
    minimumFractionDigits = 4;
    maximumFractionDigits = 6;
  } else if (abs >= 0.01 && abs < 1) {
    minimumFractionDigits = 2;
    maximumFractionDigits = 4;
  } else if (abs >= 1000) {
    minimumFractionDigits = 2;
    maximumFractionDigits = 2;
  }

  if (typeof options.decimals === 'number') {
    minimumFractionDigits = options.decimals;
    maximumFractionDigits = options.decimals;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(num);
}

export function formatCompactNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function formatQuantity(value, symbol = '') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  const num = Number(value);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: num < 1 ? 6 : 4,
  }).format(num);

  return symbol ? `${formatted} ${symbol.toUpperCase()}` : formatted;
}

export function formatSignedPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return { text: '0.00%', isPositive: true, isZero: true };
  }

  const num = Number(value);
  const isZero = Math.abs(num) < 0.005;
  const isPositive = num >= 0;
  const sign = isZero ? '' : isPositive ? '+' : '−';

  return {
    text: `${sign}${Math.abs(num).toFixed(2)}%`,
    isPositive,
    isZero,
  };
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return 'Not updated yet';
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatChartDate(timestamp, days) {
  const date = new Date(timestamp);
  if (days <= 1) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

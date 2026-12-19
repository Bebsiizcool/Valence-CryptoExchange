/**
 * Reference sample dataset used ONLY when the live CoinGecko API is unreachable
 * and no previously cached CoinGecko response is available.
 * All UI surfaces explicitly label this dataset as offline reference data.
 */

function makeSparkline(base, drift = 0.015) {
  const points = [];
  let current = base * (1 - drift * 2);
  for (let i = 0; i < 24; i += 1) {
    const wave = Math.sin(i * 0.55) * base * 0.008;
    const step = (i / 23) * base * drift * 2;
    current = base * (1 - drift) + step + wave;
    points.push(Number(current.toFixed(base < 1 ? 4 : 2)));
  }
  return points;
}

export const SAMPLE_MARKET_COINS = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: '',
    current_price: 67240.0,
    market_cap: 1328000000000,
    market_cap_rank: 1,
    total_volume: 28450000000,
    high_24h: 68120.0,
    low_24h: 65890.0,
    price_change_percentage_24h: 2.4,
    circulating_supply: 19750000,
    total_supply: 21000000,
    ath: 73738,
    sparkline_in_7d: { price: makeSparkline(67240, 0.024) },
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: '',
    current_price: 3518.4,
    market_cap: 423100000000,
    market_cap_rank: 2,
    total_volume: 14920000000,
    high_24h: 3560.0,
    low_24h: 3440.0,
    price_change_percentage_24h: 1.15,
    circulating_supply: 120280000,
    total_supply: 120280000,
    ath: 4878,
    sparkline_in_7d: { price: makeSparkline(3518.4, 0.015) },
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: '',
    current_price: 172.6,
    market_cap: 81400000000,
    market_cap_rank: 3,
    total_volume: 3820000000,
    high_24h: 179.8,
    low_24h: 170.1,
    price_change_percentage_24h: -3.2,
    circulating_supply: 471600000,
    total_supply: 586000000,
    ath: 259.96,
    sparkline_in_7d: { price: makeSparkline(172.6, -0.028) },
  },
  {
    id: 'binancecoin',
    symbol: 'bnb',
    name: 'BNB',
    image: '',
    current_price: 598.2,
    market_cap: 87400000000,
    market_cap_rank: 4,
    total_volume: 1740000000,
    high_24h: 604.5,
    low_24h: 586.0,
    price_change_percentage_24h: 0.84,
    circulating_supply: 145900000,
    total_supply: 145900000,
    ath: 717.48,
    sparkline_in_7d: { price: makeSparkline(598.2, 0.01) },
  },
  {
    id: 'ripple',
    symbol: 'xrp',
    name: 'XRP',
    image: '',
    current_price: 0.624,
    market_cap: 35400000000,
    market_cap_rank: 5,
    total_volume: 1480000000,
    high_24h: 0.641,
    low_24h: 0.608,
    price_change_percentage_24h: 1.92,
    circulating_supply: 56700000000,
    total_supply: 100000000000,
    ath: 3.4,
    sparkline_in_7d: { price: makeSparkline(0.624, 0.02) },
  },
  {
    id: 'cardano',
    symbol: 'ada',
    name: 'Cardano',
    image: '',
    current_price: 0.452,
    market_cap: 16200000000,
    market_cap_rank: 6,
    total_volume: 420000000,
    high_24h: 0.468,
    low_24h: 0.445,
    price_change_percentage_24h: -1.45,
    circulating_supply: 35900000000,
    total_supply: 45000000000,
    ath: 3.09,
    sparkline_in_7d: { price: makeSparkline(0.452, -0.014) },
  },
  {
    id: 'avalanche-2',
    symbol: 'avax',
    name: 'Avalanche',
    image: '',
    current_price: 28.9,
    market_cap: 11750000000,
    market_cap_rank: 7,
    total_volume: 390000000,
    high_24h: 29.7,
    low_24h: 27.6,
    price_change_percentage_24h: 3.65,
    circulating_supply: 406500000,
    total_supply: 446000000,
    ath: 144.96,
    sparkline_in_7d: { price: makeSparkline(28.9, 0.03) },
  },
  {
    id: 'chainlink',
    symbol: 'link',
    name: 'Chainlink',
    image: '',
    current_price: 14.35,
    market_cap: 8990000000,
    market_cap_rank: 8,
    total_volume: 315000000,
    high_24h: 14.6,
    low_24h: 13.85,
    price_change_percentage_24h: 2.1,
    circulating_supply: 626800000,
    total_supply: 1000000000,
    ath: 52.7,
    sparkline_in_7d: { price: makeSparkline(14.35, 0.018) },
  },
];

export const SAMPLE_TRENDING_IDS = ['bitcoin', 'solana', 'avalanche-2', 'chainlink'];

export function buildSampleChart(basePrice = 67240, days = 1) {
  const now = Date.now();
  const pointsCount = days <= 1 ? 36 : days <= 7 ? 42 : 48;
  const spanMs = days * 24 * 60 * 60 * 1000;
  const prices = [];

  for (let i = 0; i < pointsCount; i += 1) {
    const progress = i / (pointsCount - 1);
    const ts = Math.round(now - spanMs * (1 - progress));
    const wave = Math.sin(i * 0.48) * basePrice * 0.014 + Math.cos(i * 0.23) * basePrice * 0.008;
    const trend = (progress - 0.5) * basePrice * 0.035;
    const value = Math.max(0.0001, Number((basePrice + wave + trend).toFixed(basePrice < 1 ? 4 : 2)));
    prices.push([ts, value]);
  }

  return prices;
}

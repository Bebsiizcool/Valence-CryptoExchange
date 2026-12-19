/**
 * Central API provider configuration.
 * Decouples market data endpoints, rate limits, and auth headers from UI components
 * so providers can be swapped or upgraded in one place.
 */

const API_KEY = import.meta.env.VITE_COINGECKO_API_KEY?.trim() || '';
const API_TIER = import.meta.env.VITE_COINGECKO_API_TIER?.trim().toLowerCase() || 'demo';

const BASE_URLS = {
  demo: 'https://api.coingecko.com/api/v3',
  pro: 'https://pro-api.coingecko.com/api/v3',
};

export const MARKET_API_CONFIG = {
  provider: 'coingecko',
  hasApiKey: Boolean(API_KEY),
  baseUrl: API_TIER === 'pro' && API_KEY ? BASE_URLS.pro : BASE_URLS.demo,
  apiKey: API_KEY,
  apiTier: API_TIER,
  timeoutMs: 12000,
  // Demo key allows 30 req/min: 10s /simple/price ticks (6/min) + 45s full markets refresh
  livePollIntervalMs: API_KEY ? 10 * 1000 : 45 * 1000,
  fullMarketsIntervalMs: API_KEY ? 45 * 1000 : 90 * 1000,
  cacheTtlMs: {
    markets: API_KEY ? 10 * 1000 : 60 * 1000,
    trending: 5 * 60 * 1000,
    coinDetail: 60 * 1000,
    marketChart: 45 * 1000,
  },
  endpoints: {
    markets: '/coins/markets',
    coinDetail: (id) => `/coins/${encodeURIComponent(id)}`,
    marketChart: (id) => `/coins/${encodeURIComponent(id)}/market_chart`,
    trending: '/search/trending',
    simplePrice: '/simple/price',
  },
};

export function getProviderHeaders() {
  const headers = {
    Accept: 'application/json',
  };

  if (MARKET_API_CONFIG.apiKey) {
    const headerName =
      MARKET_API_CONFIG.apiTier === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key';
    headers[headerName] = MARKET_API_CONFIG.apiKey;
  }

  return headers;
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Eye,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { useValence } from '../context/ValenceContext';
import MarketTicker from '../components/MarketTicker';
import CoinCard from '../components/CoinCard';
import CoinIcon from '../components/CoinIcon';
import PriceChangeBadge from '../components/PriceChangeBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import MarketStatusBanner from '../components/MarketStatusBanner';
import { formatCurrency } from '../utils/formatters';

const FEATURED_HERO_IDS = ['bitcoin', 'ethereum', 'solana'];
const STABLECOIN_IDS = new Set([
  'tether',
  'usd-coin',
  'usds',
  'dai',
  'first-digital-usd',
  'ethena-usde',
  'figure-heloc',
]);

const WHY_VALENCE = [
  {
    icon: Sparkles,
    title: 'Beginner-Friendly Guidance',
    description:
      'Plain-language labels and inline tooltips explain terms like Market Cap and Volume right where you see them.',
  },
  {
    icon: Activity,
    title: 'Real-Time Market Insights',
    description:
      'Live USD pricing, 24-hour signed changes, and 7-day sparklines synced directly from the CoinGecko API.',
  },
  {
    icon: Eye,
    title: 'Transparent Order Review',
    description:
      'Every simulated Buy or Sell passes through a clear order confirmation dialog to prevent costly input mistakes.',
  },
  {
    icon: Lock,
    title: 'Security-Focused Experience',
    description:
      'Always-visible account protection status, two-factor authentication controls, and active session oversight.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: ShieldCheck,
    title: 'Create your account',
    description:
      'Set up a demo Valence profile with guided password validation and explore two-factor security controls.',
    link: { to: '/signup', label: 'Create Demo Account' },
  },
  {
    step: '02',
    icon: Compass,
    title: 'Explore cryptocurrency markets',
    description:
      'Search, sort, and filter live markets by gainers, losers, or trending coins with interactive historical charts.',
    link: { to: '/markets', label: 'Browse Live Markets' },
  },
  {
    step: '03',
    icon: Layers,
    title: 'Track your portfolio & trades',
    description:
      'Practice simulated Buy/Sell orders with safety reviews and monitor asset allocation inside your Wallet.',
    link: { to: '/wallet', label: 'Open Demo Wallet' },
  },
];

function HeroChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-[#C8103E]/45 bg-[#12070B]/95 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#F5F1F2] shadow-lg">
      {formatCurrency(payload[0].value)}
    </div>
  );
}

export default function HomePage() {
  const { coins, priceTicks, marketStatus, refreshMarkets } = useValence();
  const [selectedHeroId, setSelectedHeroId] = useState('bitcoin');

  const heroCoins = useMemo(() => {
    const matched = FEATURED_HERO_IDS.map((id) => coins.find((c) => c.id === id)).filter(Boolean);
    return matched.length ? matched : coins.slice(0, 3);
  }, [coins]);

  const activeHeroCoin = useMemo(
    () => heroCoins.find((c) => c.id === selectedHeroId) || heroCoins[0] || null,
    [heroCoins, selectedHeroId]
  );

  const overviewCoins = useMemo(() => {
    const movers = coins.filter((c) => !STABLECOIN_IDS.has(c.id));
    return (movers.length >= 4 ? movers : coins).slice(0, 4);
  }, [coins]);

  const heroTick = activeHeroCoin ? priceTicks[activeHeroCoin.id] : null;
  const heroPriceColor =
    heroTick === 'up' ? 'text-[#16C784]' : heroTick === 'down' ? 'text-[#EA3943]' : 'text-[#F5F1F2]';

  const heroChartSeries = useMemo(() => {
    const raw = activeHeroCoin?.sparkline_in_7d?.price || [];
    const tail = raw.slice(-36);
    return tail.map((price, idx) => ({ idx, price: Number(price) }));
  }, [activeHeroCoin]);

  const heroChange = activeHeroCoin?.price_change_percentage_24h ?? 0;
  const heroStroke = heroChange >= 0 ? '#16C784' : '#EA3943';

  return (
    <div className="relative">
      {/* Editorial Hero Section */}
      <section className="market-grid-bg relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
        {/* Subtle decorative SVG candlestick silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-[0.12]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 240 L120 215 L220 230 L340 175 L460 190 L580 125 L700 150 L840 95 L960 115 L1080 60 L1200 80"
            fill="none"
            stroke="#C8103E"
            strokeWidth="2.5"
          />
          {[80, 140, 200, 260, 320, 380, 440, 500, 560, 620, 680, 740, 800, 860, 920, 980, 1040, 1100].map(
            (x, idx) => {
              const barH = 26 + ((idx * 19) % 72);
              const y = 260 - barH - ((idx * 11) % 55);
              return (
                <g key={x}>
                  <line x1={x} y1={y - 12} x2={x} y2={y + barH + 12} stroke="#570019" strokeWidth="2" />
                  <rect x={x - 5} y={y} width="10" height={barH} rx="2" fill="#C8103E" />
                </g>
              );
            }
          )}
        </svg>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8103E]/35 bg-[#570019]/25 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#F5F1F2]">
              <span className="h-2 w-2 rounded-full bg-[#E52B50]" />
              <span>VALENCE CRYPTO EXCHANGE • CLARITY BY DESIGN</span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#F5F1F2] sm:text-5xl lg:text-[3.4rem]">
              The Future of Trading.
              <span className="mt-1 block bg-gradient-to-r from-[#E52B50] via-[#C8103E] to-[#F5F1F2] bg-clip-text text-transparent">
                Within Your Reach.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A49AA0] sm:text-lg">
              Valence strips away noisy exchange clutter so both first-time explorers and active
              traders can inspect live cryptocurrency markets, understand every metric, and review
              simulated orders with total confidence.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/markets" className="valence-btn-primary px-6 py-3 text-sm sm:text-base">
                <span>Explore Markets</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/trade" className="valence-btn-secondary px-6 py-3 text-sm sm:text-base">
                <BarChart3 className="h-4 w-4 text-[#E52B50]" />
                <span>Start Trading</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[#A49AA0]">
              {[
                'Live CoinGecko USD Feeds',
                'Error-Preventing Order Review',
                'Zero Real-Money Risk (HCI Demo)',
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#E52B50]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Market Visualization */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            {/* Sparingly placed floating coin badges */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-5 -left-3 z-20 hidden rounded-2xl border border-[#C8103E]/35 bg-[#12080D]/90 px-3 py-2 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C8103E]/25 font-mono text-[11px] font-bold text-[#E52B50]">
                ₿
              </span>
              <span className="font-mono text-xs font-semibold text-[#F5F1F2]">BTC</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -bottom-4 -right-2 z-20 hidden rounded-2xl border border-[#C8103E]/35 bg-[#12080D]/90 px-3 py-2 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#570019]/50 font-mono text-[11px] font-bold text-[#F5F1F2]">
                Ξ
              </span>
              <span className="font-mono text-xs font-semibold text-[#F5F1F2]">ETH • SOL</span>
            </motion.div>

            <div className="valence-card relative overflow-hidden p-5 sm:p-6">
              {/* Top Selector Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8103E]/20 pb-4">
                <div className="flex items-center gap-2">
                  {heroCoins.map((c) => {
                    const active = c.id === activeHeroCoin?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedHeroId(c.id)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#E52B50]/65 bg-[#570019]/45 text-[#F5F1F2]'
                            : 'border-[#C8103E]/20 bg-[#080508]/70 text-[#A49AA0] hover:text-[#F5F1F2]'
                        }`}
                      >
                        <CoinIcon src={c.image} symbol={c.symbol} name={c.name} size="xs" />
                        <span className="font-mono uppercase">{c.symbol}/USDT</span>
                      </button>
                    );
                  })}
                </div>

                <span className="rounded-full border border-[#C8103E]/25 bg-[#080508]/80 px-2.5 py-1 text-[11px] font-medium text-[#A49AA0]">
                  {marketStatus.isSampleFallback ? 'Reference Price' : 'Live Snapshot'}
                </span>
              </div>

              {/* Price & Delta */}
              {activeHeroCoin ? (
                <>
                  <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-[#A49AA0]">
                        {activeHeroCoin.name} Spot Index
                      </p>
                      <div className="mt-1 flex items-center gap-3">
                        <span
                          className={`font-mono text-3xl font-bold tracking-tight transition-colors duration-500 tabular-nums sm:text-4xl ${heroPriceColor}`}
                        >
                          {formatCurrency(activeHeroCoin.current_price)}
                        </span>
                        <PriceChangeBadge value={heroChange} showIcon size="sm" />
                      </div>
                    </div>

                    <Link
                      to={`/trade?coin=${encodeURIComponent(activeHeroCoin.id)}`}
                      className="rounded-xl border border-[#C8103E]/35 bg-[#C8103E]/15 px-3.5 py-2 text-xs font-semibold text-[#F5F1F2] transition-colors hover:bg-[#C8103E]/35"
                    >
                      Open in Trade →
                    </Link>
                  </div>

                  {/* Animated Hero Sparkline */}
                  <div className="mt-5 h-48 w-full rounded-xl border border-[#C8103E]/15 bg-[#080508]/65 p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={heroChartSeries} margin={{ top: 8, right: 6, left: 6, bottom: 4 }}>
                        <defs>
                          <linearGradient id="valence-hero-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={heroStroke} stopOpacity={0.35} />
                            <stop offset="100%" stopColor={heroStroke} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <YAxis domain={['dataMin', 'dataMax']} hide />
                        <Tooltip content={<HeroChartTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke={heroStroke}
                          strokeWidth={2.5}
                          fill="url(#valence-hero-grad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* 24h Range Indicators */}
                  <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-[#C8103E]/15 bg-[#080508]/75 p-3">
                      <p className="text-[#A49AA0]">24h Low</p>
                      <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                        {formatCurrency(activeHeroCoin.low_24h)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#C8103E]/15 bg-[#080508]/75 p-3">
                      <p className="text-[#A49AA0]">24h High</p>
                      <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                        {formatCurrency(activeHeroCoin.high_24h)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#C8103E]/15 bg-[#080508]/75 p-3">
                      <p className="text-[#A49AA0]">24h Volume</p>
                      <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                        {formatCurrency(activeHeroCoin.total_volume, { compact: true })}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-16 text-center text-sm text-[#A49AA0]">
                  Loading live market preview...
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Market Ticker */}
      <MarketTicker coins={coins} isSampleFallback={marketStatus.isSampleFallback} />

      {/* Market Overview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
              Market Overview
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F1F2] sm:text-3xl">
              Major Assets at a Glance
            </h2>
          </div>

          <Link
            to="/markets"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E52B50] transition-colors hover:text-[#F5F1F2]"
          >
            <span>View All Markets</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5">
          <MarketStatusBanner marketStatus={marketStatus} onRefresh={refreshMarkets} compact />
        </div>

        <div className="mt-6">
          {marketStatus.isLoading && overviewCoins.length === 0 ? (
            <LoadingSkeleton variant="card" count={4} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {overviewCoins.map((coin, index) => (
                <CoinCard key={coin.id} coin={coin} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Valence */}
      <section className="border-y border-[#C8103E]/15 bg-[#0D060A]/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
              Why Valence
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F1F2] sm:text-3xl">
              Built to Solve Everyday Crypto Confusion
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A49AA0] sm:text-base">
              Traditional exchanges overwhelm beginners with dense jargon and hidden warnings.
              Valence prioritizes calm visual hierarchy, clear system status, and safer decisions.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_VALENCE.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="valence-card-hover p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C8103E]/35 bg-[#570019]/35 text-[#E52B50]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#F5F1F2]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A49AA0]">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
            How It Works
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F1F2] sm:text-3xl">
            Three Clear Steps to Explore Crypto
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((stepItem, idx) => {
            const Icon = stepItem.icon;
            return (
              <motion.div
                key={stepItem.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="valence-card relative flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-widest text-[#E52B50]">
                      STEP {stepItem.step}
                    </span>
                    <Icon className="h-5 w-5 text-[#A49AA0]" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#F5F1F2]">
                    {stepItem.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A49AA0]">
                    {stepItem.description}
                  </p>
                </div>

                <Link
                  to={stepItem.link.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E52B50] transition-colors hover:text-[#F5F1F2]"
                >
                  <span>{stepItem.link.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#C8103E]/35 bg-gradient-to-br from-[#570019]/50 via-[#14080E] to-[#080508] p-8 sm:p-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
                Ready to Explore?
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F1F2] sm:text-3xl">
                Inspect Live Markets & Practice Risk-Free Simulated Trades
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A49AA0] sm:text-base">
                Browse real-time CoinGecko prices, test our beginner-friendly order review modal,
                and watch your demo portfolio update instantly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/markets" className="valence-btn-primary px-6 py-3">
                <span>Explore Markets</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/wallet" className="valence-btn-secondary px-6 py-3">
                View Demo Wallet
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

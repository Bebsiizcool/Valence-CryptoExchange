import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, History, ShieldAlert } from 'lucide-react';
import { useValence } from '../context/ValenceContext';
import CoinIcon from '../components/CoinIcon';
import PriceChangeBadge from '../components/PriceChangeBadge';
import PriceChart from '../components/PriceChart';
import TradingPanel from '../components/TradingPanel';
import OrderConfirmationModal from '../components/OrderConfirmationModal';
import MarketStatusBanner from '../components/MarketStatusBanner';
import InfoTooltip from '../components/InfoTooltip';
import { formatCurrency, formatQuantity } from '../utils/formatters';

const STABLECOIN_IDS = new Set([
  'tether',
  'usd-coin',
  'usds',
  'dai',
  'first-digital-usd',
  'ethena-usde',
  'figure-heloc',
]);

export default function TradePage() {
  const {
    coins,
    priceTicks,
    marketStatus,
    refreshMarkets,
    portfolio,
    executeSimulatedOrder,
  } = useValence();

  const [searchParams, setSearchParams] = useSearchParams();
  const [timeframe, setTimeframe] = useState('1D');
  const [pendingOrder, setPendingOrder] = useState(null);

  const requestedCoinId = searchParams.get('coin') || 'bitcoin';

  const selectedCoin = useMemo(() => {
    return (
      coins.find((c) => c.id === requestedCoinId) ||
      coins.find((c) => c.id === 'bitcoin') ||
      coins[0] ||
      null
    );
  }, [coins, requestedCoinId]);

  const holdingQty = selectedCoin
    ? portfolio.holdings[selectedCoin.id]?.quantity || 0
    : 0;

  function handleCoinChange(nextId) {
    setSearchParams({ coin: nextId }, { replace: true });
  }

  function handleConfirmOrder() {
    if (!pendingOrder) return;
    const result = executeSimulatedOrder({
      side: pendingOrder.side,
      coin: pendingOrder.coin,
      quantity: pendingOrder.quantity,
      price: pendingOrder.unitPrice,
    });
    if (result.ok) {
      setPendingOrder(null);
    }
  }

  const quickCoins = useMemo(() => {
    const nonStable = coins.filter((c) => !STABLECOIN_IDS.has(c.id));
    return (nonStable.length >= 6 ? nonStable : coins).slice(0, 6);
  }, [coins]);

  const activeTick = selectedCoin ? priceTicks[selectedCoin.id] : null;
  const activePriceColor =
    activeTick === 'up'
      ? 'text-[#16C784]'
      : activeTick === 'down'
        ? 'text-[#EA3943]'
        : 'text-[#F5F1F2]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Top Prototype Notice + Status */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C8103E]/30 bg-[#570019]/20 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#F5F1F2]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#E52B50]" />
            <span>
              <strong>Simulated Trading Workspace:</strong> Uses live CoinGecko market prices with
              virtual demo funds. No real trades or blockchain settlements occur.
            </span>
          </div>
          <Link to="/wallet" className="font-semibold text-[#E52B50] hover:underline">
            View Demo Wallet →
          </Link>
        </div>

        <MarketStatusBanner marketStatus={marketStatus} onRefresh={refreshMarkets} compact />
      </div>

      {/* Asset Header & Pair Switcher */}
      <div className="valence-card mb-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {selectedCoin ? (
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-3">
                <CoinIcon
                  src={selectedCoin.image}
                  symbol={selectedCoin.symbol}
                  name={selectedCoin.name}
                  size="lg"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-xl font-bold text-[#F5F1F2]">
                      {selectedCoin.symbol.toUpperCase()} / USDT
                    </h1>
                    <span className="rounded-md border border-[#C8103E]/25 bg-[#080508] px-2 py-0.5 text-[11px] text-[#A49AA0]">
                      {selectedCoin.name}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span
                      className={`font-mono text-2xl font-bold transition-colors duration-500 tabular-nums ${activePriceColor}`}
                    >
                      {formatCurrency(selectedCoin.current_price)}
                    </span>
                    <PriceChangeBadge
                      value={selectedCoin.price_change_percentage_24h}
                      showIcon
                      size="xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-l border-[#C8103E]/20 pl-4 text-xs sm:gap-6 sm:pl-6">
                <div>
                  <span className="flex items-center gap-1 text-[#A49AA0]">
                    <span>24h High</span>
                    <InfoTooltip
                      term="24h High"
                      explanation="Highest USD price reached by this asset in the last 24 hours."
                    />
                  </span>
                  <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                    {formatCurrency(selectedCoin.high_24h)}
                  </p>
                </div>

                <div>
                  <span className="flex items-center gap-1 text-[#A49AA0]">
                    <span>24h Low</span>
                    <InfoTooltip
                      term="24h Low"
                      explanation="Lowest USD price reached by this asset in the last 24 hours."
                    />
                  </span>
                  <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                    {formatCurrency(selectedCoin.low_24h)}
                  </p>
                </div>

                <div>
                  <span className="text-[#A49AA0]">24h Volume</span>
                  <p className="mt-1 font-mono font-semibold text-[#F5F1F2] tabular-nums">
                    {formatCurrency(selectedCoin.total_volume, { compact: true })}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-12 w-64 animate-pulse rounded-xl bg-[#570019]/30" />
          )}

          {/* Pair Picker */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5">
              {quickCoins.map((c) => {
                const active = c.id === selectedCoin?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleCoinChange(c.id)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold uppercase transition-colors ${
                      active
                        ? 'border-[#E52B50] bg-[#C8103E] text-[#F5F1F2]'
                        : 'border-[#C8103E]/25 bg-[#080508] text-[#A49AA0] hover:text-[#F5F1F2]'
                    }`}
                  >
                    {c.symbol}
                  </button>
                );
              })}
            </div>

            {coins.length > 0 && (
              <select
                aria-label="Select cryptocurrency pair"
                value={selectedCoin?.id || 'bitcoin'}
                onChange={(e) => handleCoinChange(e.target.value)}
                className="valence-input w-40 py-1.5 text-xs"
              >
                {coins.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.symbol.toUpperCase()})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Main Trading Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Chart + Recent Simulated Orders */}
        <div className="space-y-6 lg:col-span-8">
          <PriceChart
            coin={selectedCoin}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            height={360}
          />

          {/* Recent Simulated Orders */}
          <div className="valence-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#C8103E]/15 pb-3.5">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#E52B50]" />
                <h2 className="font-display text-base font-bold text-[#F5F1F2]">
                  Recent Simulated Orders
                </h2>
              </div>
              <Link
                to="/wallet"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E52B50] hover:text-[#F5F1F2]"
              >
                <span>See Portfolio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {portfolio.orders.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#A49AA0]">
                No simulated orders yet. Use the Order Ticket on the right to preview one.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#A49AA0]">
                      <th className="py-2 font-medium">Side</th>
                      <th className="py-2 font-medium">Asset</th>
                      <th className="py-2 text-right font-medium">Amount</th>
                      <th className="py-2 text-right font-medium">Price</th>
                      <th className="py-2 text-right font-medium">Total</th>
                      <th className="py-2 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8103E]/12">
                    {portfolio.orders.slice(0, 6).map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-2.5">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                              ord.side === 'buy'
                                ? 'bg-[#16C784]/15 text-[#16C784]'
                                : 'bg-[#EA3943]/15 text-[#EA3943]'
                            }`}
                          >
                            {ord.side}
                          </span>
                        </td>
                        <td className="py-2.5 font-semibold text-[#F5F1F2]">
                          {ord.name} ({ord.symbol})
                        </td>
                        <td className="py-2.5 text-right font-mono text-[#F5F1F2] tabular-nums">
                          {formatQuantity(ord.quantity, ord.symbol)}
                        </td>
                        <td className="py-2.5 text-right font-mono text-[#A49AA0] tabular-nums">
                          {formatCurrency(ord.price)}
                        </td>
                        <td className="py-2.5 text-right font-mono font-semibold text-[#F5F1F2] tabular-nums">
                          {formatCurrency(ord.total)}
                        </td>
                        <td className="py-2.5 text-right text-[#A49AA0]">{ord.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Panel */}
        <div className="lg:col-span-4">
          <TradingPanel
            coin={selectedCoin}
            usdBalance={portfolio.usdBalance}
            coinHoldingQty={holdingQty}
            onReviewOrder={setPendingOrder}
          />
        </div>
      </div>

      {/* HCI Order Confirmation Modal */}
      <OrderConfirmationModal
        order={pendingOrder}
        onCancel={() => setPendingOrder(null)}
        onConfirm={handleConfirmOrder}
      />
    </motion.div>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ShieldAlert, Wallet as WalletIcon } from 'lucide-react';
import { useValence } from '../context/ValenceContext';
import { SAMPLE_MARKET_COINS } from '../data/fallbackMarketData';
import CoinIcon from '../components/CoinIcon';
import PriceChangeBadge from '../components/PriceChangeBadge';
import PortfolioCard from '../components/PortfolioCard';
import AssetAllocation from '../components/AssetAllocation';
import DemoTransferModal from '../components/DemoTransferModal';
import MarketStatusBanner from '../components/MarketStatusBanner';
import { formatCurrency, formatQuantity } from '../utils/formatters';

export default function WalletPage() {
  const { coins, marketStatus, refreshMarkets, portfolio, resetDemoPortfolio } = useValence();
  const [transferMode, setTransferMode] = useState(null); // 'deposit' | 'withdraw' | null

  const enrichedHoldings = useMemo(() => {
    const entries = Object.values(portfolio.holdings || {});
    return entries
      .map((holding) => {
        const liveCoin =
          coins.find((c) => c.id === holding.id) ||
          SAMPLE_MARKET_COINS.find((c) => c.id === holding.id);
        const currentPrice = liveCoin?.current_price ?? holding.avgBuyPrice;
        const change24h = liveCoin?.price_change_percentage_24h ?? 0;
        const valueUsd = holding.quantity * currentPrice;
        const prevValueUsd = valueUsd / (1 + change24h / 100);
        const delta24hUsd = valueUsd - prevValueUsd;

        return {
          ...holding,
          image: liveCoin?.image || '',
          currentPrice,
          change24h,
          valueUsd,
          delta24hUsd,
        };
      })
      .sort((a, b) => b.valueUsd - a.valueUsd);
  }, [portfolio.holdings, coins]);

  const { totalValue, change24hUsd, change24hPercent, allocationItems, performanceSeries } =
    useMemo(() => {
      const cryptoSum = enrichedHoldings.reduce((acc, item) => acc + item.valueUsd, 0);
      const total = cryptoSum + portfolio.usdBalance;
      const totalDeltaUsd = enrichedHoldings.reduce((acc, item) => acc + item.delta24hUsd, 0);
      const prevTotal = total - totalDeltaUsd;
      const deltaPct = prevTotal > 0 ? (totalDeltaUsd / prevTotal) * 100 : 0;

      const alloc = [
        ...enrichedHoldings.slice(0, 4).map((h) => ({
          name: h.symbol.toUpperCase(),
          value: h.valueUsd,
          percent: total > 0 ? (h.valueUsd / total) * 100 : 0,
        })),
        {
          name: 'USD Cash',
          value: portfolio.usdBalance,
          percent: total > 0 ? (portfolio.usdBalance / total) * 100 : 0,
        },
      ].filter((item) => item.value > 0.01);

      // Build smooth 7-day valuation curve anchored at today's live total
      const labels = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];
      const factors = [0.942, 0.958, 0.951, 0.974, 0.986, 1 - deltaPct / 100, 1];
      const perf = labels.map((day, i) => ({
        day,
        value: Number((total * factors[i]).toFixed(2)),
      }));

      return {
        totalValue: total,
        change24hUsd: totalDeltaUsd,
        change24hPercent: deltaPct,
        allocationItems: alloc,
        performanceSeries: perf,
      };
    }, [enrichedHoldings, portfolio.usdBalance]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E52B50]">
            Portfolio & Holdings
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F5F1F2] sm:text-4xl">
            Valence Demo Wallet
          </h1>
          <p className="mt-1.5 text-sm text-[#A49AA0]">
            Track simulated holdings valued at live CoinGecko prices, inspect asset allocation, and
            preview deposit/withdrawal flows.
          </p>
        </div>

        <Link to="/trade" className="valence-btn-primary self-start sm:self-auto">
          <span>Simulate New Trade</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* HCI Scope Banner + Live Market Status */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-[#C8103E]/25 bg-[#570019]/20 px-4 py-2.5 text-xs text-[#F5F1F2]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#E52B50]" />
          <span>
            <strong>Prototype Custody Notice:</strong> Balances shown below are sample HCI portfolio
            data stored locally in your browser. Deposit and Withdraw buttons open educational modal
            previews only.
          </span>
        </div>

        <MarketStatusBanner marketStatus={marketStatus} onRefresh={refreshMarkets} compact />
      </div>

      {/* Top Grid: Portfolio Balance/Chart + Allocation Donut */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PortfolioCard
            totalValue={totalValue}
            usdBalance={portfolio.usdBalance}
            change24hPercent={change24hPercent}
            change24hUsd={change24hUsd}
            performanceSeries={performanceSeries}
            onOpenDeposit={() => setTransferMode('deposit')}
            onOpenWithdraw={() => setTransferMode('withdraw')}
            onResetDemo={resetDemoPortfolio}
          />
        </div>

        <div className="lg:col-span-4">
          <AssetAllocation items={allocationItems} />
        </div>
      </div>

      {/* Holdings Table */}
      <div className="valence-card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#C8103E]/20 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <WalletIcon className="h-5 w-5 text-[#E52B50]" />
            <h2 className="font-display text-lg font-bold text-[#F5F1F2]">
              Cryptocurrency Holdings
            </h2>
          </div>
          <span className="text-xs text-[#A49AA0]">{enrichedHoldings.length} active assets</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#C8103E]/15 bg-[#14090E]/75 text-xs uppercase tracking-wider text-[#A49AA0]">
                <th className="px-6 py-3 font-semibold">Asset</th>
                <th className="px-4 py-3 text-right font-semibold">Live Price</th>
                <th className="px-4 py-3 text-right font-semibold">24h Change</th>
                <th className="px-4 py-3 text-right font-semibold">Holding Quantity</th>
                <th className="px-4 py-3 text-right font-semibold">Asset Value</th>
                <th className="px-6 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C8103E]/12 text-sm">
              {enrichedHoldings.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#570019]/15">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <CoinIcon src={item.image} symbol={item.symbol} name={item.name} size="sm" />
                      <div>
                        <p className="font-semibold text-[#F5F1F2]">{item.name}</p>
                        <p className="font-mono text-xs uppercase text-[#A49AA0]">{item.symbol}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-right font-mono text-[#F5F1F2] tabular-nums">
                    {formatCurrency(item.currentPrice)}
                  </td>

                  <td className="px-4 py-4 text-right">
                    <PriceChangeBadge value={item.change24h} showIcon size="xs" />
                  </td>

                  <td className="px-4 py-4 text-right font-mono text-[#F5F1F2] tabular-nums">
                    {formatQuantity(item.quantity, item.symbol)}
                  </td>

                  <td className="px-4 py-4 text-right font-mono font-bold text-[#F5F1F2] tabular-nums">
                    {formatCurrency(item.valueUsd)}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/trade?coin=${encodeURIComponent(item.id)}`}
                      className="rounded-lg border border-[#C8103E]/30 px-3 py-1.5 text-xs font-semibold text-[#F5F1F2] transition-colors hover:border-[#E52B50] hover:bg-[#C8103E]/25"
                    >
                      Trade
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Educational Deposit/Withdraw Modal */}
      <DemoTransferModal mode={transferMode} onClose={() => setTransferMode(null)} />
    </motion.div>
  );
}

import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import InfoTooltip from './InfoTooltip';
import { formatCurrency, formatQuantity } from '../utils/formatters';

export default function TradingPanel({
  coin,
  usdBalance,
  coinHoldingQty = 0,
  onReviewOrder,
}) {
  const [side, setSide] = useState('buy');
  const [amountInput, setAmountInput] = useState('0.05');
  const [inputMode, setInputMode] = useState('coin'); // 'coin' | 'usd'

  const unitPrice = coin?.current_price || 0;
  const parsedAmount = Number(amountInput);
  const validPositive = !Number.isNaN(parsedAmount) && parsedAmount > 0 && unitPrice > 0;

  const { coinQty, estimatedTotal } = useMemo(() => {
    if (!validPositive) {
      return { coinQty: 0, estimatedTotal: 0 };
    }
    if (inputMode === 'coin') {
      return {
        coinQty: parsedAmount,
        estimatedTotal: parsedAmount * unitPrice,
      };
    }
    return {
      coinQty: parsedAmount / unitPrice,
      estimatedTotal: parsedAmount,
    };
  }, [validPositive, inputMode, parsedAmount, unitPrice]);

  const validationError = useMemo(() => {
    if (!amountInput.trim()) return 'Enter an amount to preview your simulated order.';
    if (!validPositive) return 'Amount must be greater than zero.';
    if (side === 'buy' && estimatedTotal > usdBalance) {
      return `Insufficient simulated USD balance (${formatCurrency(usdBalance)} available).`;
    }
    if (side === 'sell' && coinQty > coinHoldingQty + 1e-8) {
      return `Insufficient ${(coin?.symbol || '').toUpperCase()} balance (${formatQuantity(
        coinHoldingQty,
        coin?.symbol
      )} available).`;
    }
    return null;
  }, [amountInput, validPositive, side, estimatedTotal, usdBalance, coinQty, coinHoldingQty, coin?.symbol]);

  function applyPercent(pct) {
    if (!unitPrice) return;
    if (side === 'buy') {
      const targetUsd = usdBalance * pct;
      if (inputMode === 'usd') {
        setAmountInput(targetUsd.toFixed(2));
      } else {
        setAmountInput((targetUsd / unitPrice).toFixed(6));
      }
    } else {
      const targetCoin = coinHoldingQty * pct;
      if (inputMode === 'coin') {
        setAmountInput(targetCoin.toFixed(6));
      } else {
        setAmountInput((targetCoin * unitPrice).toFixed(2));
      }
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (validationError || !coin) return;
    onReviewOrder({
      side,
      coin,
      quantity: Number(coinQty.toFixed(8)),
      unitPrice,
      total: Number(estimatedTotal.toFixed(2)),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="valence-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-[#F5F1F2]">Order Ticket</h2>
            <InfoTooltip
              term="Simulated Market Order"
              explanation="Buys or sells immediately at the current CoinGecko reference price. VALENCE adds a mandatory Review Order step to prevent costly mistakes."
            />
          </div>
          <span className="rounded-full border border-[#C8103E]/35 bg-[#570019]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#E52B50]">
            Demo Mode
          </span>
        </div>

        {/* Buy / Sell Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#C8103E]/20 bg-[#080508] p-1">
          <button
            type="button"
            onClick={() => setSide('buy')}
            className={`rounded-lg py-2 text-sm font-bold transition-all ${
              side === 'buy'
                ? 'bg-[#16C784] text-[#080508] shadow-sm'
                : 'text-[#A49AA0] hover:text-[#F5F1F2]'
            }`}
          >
            Buy {(coin?.symbol || 'BTC').toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => setSide('sell')}
            className={`rounded-lg py-2 text-sm font-bold transition-all ${
              side === 'sell'
                ? 'bg-[#EA3943] text-[#F5F1F2] shadow-sm'
                : 'text-[#A49AA0] hover:text-[#F5F1F2]'
            }`}
          >
            Sell {(coin?.symbol || 'BTC').toUpperCase()}
          </button>
        </div>

        {/* Available Balance */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C8103E]/15 bg-[#080508]/60 px-3.5 py-2.5 text-xs">
          <span className="text-[#A49AA0]">
            {side === 'buy' ? 'Available Demo Cash' : `Available ${(coin?.symbol || '').toUpperCase()}`}
          </span>
          <span className="font-mono font-semibold text-[#F5F1F2] tabular-nums">
            {side === 'buy'
              ? formatCurrency(usdBalance)
              : formatQuantity(coinHoldingQty, coin?.symbol)}
          </span>
        </div>

        {/* Input Mode Toggle & Amount */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="order-amount" className="font-medium text-[#F5F1F2]">
              {inputMode === 'coin'
                ? `Amount (${(coin?.symbol || 'BTC').toUpperCase()})`
                : 'Amount (USD)'}
            </label>
            <button
              type="button"
              onClick={() => {
                if (validPositive) {
                  setAmountInput(
                    inputMode === 'coin'
                      ? estimatedTotal.toFixed(2)
                      : coinQty.toFixed(6)
                  );
                }
                setInputMode((m) => (m === 'coin' ? 'usd' : 'coin'));
              }}
              className="font-medium text-[#E52B50] transition-colors hover:text-[#F5F1F2]"
            >
              Switch to {inputMode === 'coin' ? 'USD' : (coin?.symbol || 'BTC').toUpperCase()}
            </button>
          </div>

          <div className="relative">
            <input
              id="order-amount"
              type="number"
              step="any"
              min="0"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="0.00"
              className="valence-input pr-20 font-mono text-base font-semibold tabular-nums"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold uppercase text-[#A49AA0]">
              {inputMode === 'coin' ? coin?.symbol || 'BTC' : 'USD'}
            </span>
          </div>

          {/* Quick Percentage Pills */}
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {[0.25, 0.5, 0.75, 1].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => applyPercent(pct)}
                className="rounded-lg border border-[#C8103E]/25 bg-[#14090E] py-1.5 font-mono text-xs font-medium text-[#A49AA0] transition-colors hover:border-[#E52B50] hover:text-[#F5F1F2]"
              >
                {pct === 1 ? 'MAX' : `${pct * 100}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="mt-5 space-y-2.5 rounded-xl border border-[#C8103E]/20 bg-[#080508]/75 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[#A49AA0]">
              <span>Market Price</span>
              <InfoTooltip
                term="Reference Market Price"
                explanation="Live USD price pulled from CoinGecko. Actual exchanges may have small bid/ask spreads."
              />
            </span>
            <span className="font-mono font-semibold text-[#F5F1F2] tabular-nums">
              {formatCurrency(unitPrice)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#A49AA0]">Estimated Quantity</span>
            <span className="font-mono text-[#F5F1F2] tabular-nums">
              {formatQuantity(coinQty, coin?.symbol)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[#A49AA0]">
              <span>Platform Fee</span>
              <InfoTooltip
                term="Simulated Fee"
                explanation="Prototype trading simulation uses 0% fee so beginners can clearly see exact price × quantity math."
              />
            </span>
            <span className="font-mono text-[#16C784]">$0.00 (Demo)</span>
          </div>

          <div className="flex items-center justify-between border-t border-[#C8103E]/20 pt-2.5 text-sm font-bold">
            <span className="text-[#F5F1F2]">Estimated Total</span>
            <span className="font-mono text-[#F5F1F2] tabular-nums">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
        </div>

        {/* Error Prevention Inline Feedback */}
        {validationError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{validationError}</span>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-2.5">
        <button
          type="submit"
          disabled={Boolean(validationError) || !coin}
          className="valence-btn-primary w-full py-3 text-sm"
        >
          <span>Review {side === 'buy' ? 'Buy' : 'Sell'} Order</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#A49AA0]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#E52B50]" />
          <span>Step 2 shows full confirmation before demo execution</span>
        </p>
      </div>
    </form>
  );
}

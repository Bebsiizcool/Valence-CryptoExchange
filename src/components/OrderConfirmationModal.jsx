import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import CoinIcon from './CoinIcon';
import { formatCurrency, formatQuantity } from '../utils/formatters';

/**
 * Mandatory HCI Error-Prevention confirmation step before executing a simulated trade.
 */
export default function OrderConfirmationModal({ order, onCancel, onConfirm }) {
  return (
    <AnimatePresence>
      {order && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-order-title"
            className="w-full max-w-md rounded-2xl border border-[#C8103E]/40 bg-[#10070B] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    order.side === 'buy'
                      ? 'border-[#16C784]/40 bg-[#16C784]/15 text-[#16C784]'
                      : 'border-[#EA3943]/40 bg-[#EA3943]/15 text-[#EA3943]'
                  }`}
                >
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="confirm-order-title" className="font-display text-lg font-bold text-[#F5F1F2]">
                    Review Simulated {order.side === 'buy' ? 'Buy' : 'Sell'} Order
                  </h2>
                  <p className="text-xs text-[#A49AA0]">
                    Please verify every detail before confirming.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close order review"
                className="rounded-lg p-1.5 text-[#A49AA0] transition-colors hover:text-[#F5F1F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Asset Banner */}
            <div className="mt-5 flex items-center justify-between rounded-xl border border-[#C8103E]/25 bg-[#080508]/80 p-3.5">
              <div className="flex items-center gap-3">
                <CoinIcon
                  src={order.coin.image}
                  symbol={order.coin.symbol}
                  name={order.coin.name}
                  size="md"
                />
                <div>
                  <p className="font-semibold text-[#F5F1F2]">{order.coin.name}</p>
                  <p className="font-mono text-xs uppercase text-[#A49AA0]">
                    {order.coin.symbol} / USD
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-bold uppercase ${
                  order.side === 'buy'
                    ? 'bg-[#16C784]/15 text-[#16C784]'
                    : 'bg-[#EA3943]/15 text-[#EA3943]'
                }`}
              >
                {order.side}
              </span>
            </div>

            {/* Breakdown */}
            <div className="mt-4 space-y-2.5 rounded-xl border border-[#C8103E]/18 bg-[#14090E]/75 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#A49AA0]">Order Amount</span>
                <span className="font-mono font-semibold text-[#F5F1F2] tabular-nums">
                  {formatQuantity(order.quantity, order.coin.symbol)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A49AA0]">Reference Unit Price</span>
                <span className="font-mono text-[#F5F1F2] tabular-nums">
                  {formatCurrency(order.unitPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A49AA0]">Simulated Fee (0.00%)</span>
                <span className="font-mono text-[#16C784]">$0.00</span>
              </div>
              <div className="flex justify-between border-t border-[#C8103E]/20 pt-2.5 font-semibold">
                <span className="text-[#F5F1F2]">Estimated Total</span>
                <span className="font-mono text-base text-[#F5F1F2] tabular-nums">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>

            {/* Educational / Prototype Notice */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C8103E]/30 bg-[#570019]/25 p-3.5 text-xs leading-relaxed text-[#F5F1F2]/90">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E52B50]" />
              <p>
                <strong className="text-[#F5F1F2]">HCI Prototype Notice:</strong> This is a
                simulated order for usability demonstration. No real cryptocurrency, wallet custody,
                or financial transaction takes place.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={onCancel} className="valence-btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5F1F2] transition-all active:scale-[0.98] ${
                  order.side === 'buy'
                    ? 'bg-[#16C784] text-[#080508] hover:bg-[#19DC92]'
                    : 'bg-[#EA3943] hover:bg-[#F24B54]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Confirm {order.side === 'buy' ? 'Buy' : 'Sell'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

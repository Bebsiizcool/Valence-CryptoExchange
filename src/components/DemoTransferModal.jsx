import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Info, ShieldAlert, X } from 'lucide-react';

export default function DemoTransferModal({ mode, onClose }) {
  const isDeposit = mode === 'deposit';

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-[#C8103E]/40 bg-[#10070B] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8103E]/40 bg-[#570019]/40 text-[#E52B50]">
                  {isDeposit ? (
                    <ArrowDownLeft className="h-5 w-5" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#F5F1F2]">
                    {isDeposit ? 'Demo Deposit Flow' : 'Demo Withdrawal Flow'}
                  </h2>
                  <p className="text-xs text-[#A49AA0]">Educational HCI Interface Preview</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#A49AA0] hover:text-[#F5F1F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 rounded-xl border border-[#C8103E]/25 bg-[#080508]/80 p-4 text-xs leading-relaxed text-[#A49AA0]">
              <div className="flex items-center gap-2 font-semibold text-[#F5F1F2]">
                <ShieldAlert className="h-4 w-4 text-[#E52B50]" />
                <span>No Real Blockchain or Fiat Transfers</span>
              </div>
              <p>
                In accordance with the VALENCE HCI project scope, real deposits, withdrawals,
                blockchain addresses, and payment gateways are intentionally out of scope.
              </p>
              <p>
                {isDeposit
                  ? 'On a production exchange, this screen would display a verified deposit address, network selector (e.g., ERC-20 / Solana), and QR code with clear network-mismatch warnings.'
                  : 'On a production exchange, this screen would require 2FA verification, destination address validation, and network fee disclosure before confirming a transfer.'}
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C8103E]/20 bg-[#14090E] p-3 text-xs text-[#A49AA0]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E52B50]" />
              <span>
                You can test portfolio changes anytime by executing simulated Buy/Sell orders on the
                Trade page or resetting your demo balance.
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <button type="button" onClick={onClose} className="valence-btn-primary w-full">
                Understood
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

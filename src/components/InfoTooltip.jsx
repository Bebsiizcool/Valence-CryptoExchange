import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Beginner-friendly inline glossary tooltip (Recognition rather than recall).
 */
export default function InfoTooltip({ term, explanation, position = 'top' }) {
  const [open, setOpen] = useState(false);

  const posClass =
    position === 'bottom'
      ? 'top-full mt-2 left-1/2 -translate-x-1/2'
      : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`Explain ${term}`}
        className="inline-flex items-center justify-center rounded-full p-0.5 text-[#A49AA0] transition-colors hover:text-[#F5F1F2] focus:outline-none focus:ring-2 focus:ring-[#E52B50]/50"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 w-60 rounded-xl border border-[#C8103E]/40 bg-[#12080C] p-3 text-left text-xs leading-relaxed text-[#F5F1F2] shadow-xl ${posClass}`}
        >
          {term && <span className="mb-1 block font-semibold text-[#E52B50]">{term}</span>}
          <span className="text-[#A49AA0]">{explanation}</span>
        </span>
      )}
    </span>
  );
}

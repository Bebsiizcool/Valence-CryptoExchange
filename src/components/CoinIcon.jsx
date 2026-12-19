import { useState } from 'react';

const SYMBOL_ACCENTS = {
  btc: 'from-[#C8103E]/30 to-[#570019]/70 text-[#F5F1F2]',
  eth: 'from-[#570019]/70 to-[#1E1024]/90 text-[#F5F1F2]',
  sol: 'from-[#C8103E]/25 to-[#170B10]/90 text-[#F5F1F2]',
};

export default function CoinIcon({ src, symbol = '?', name = 'Coin', size = 'md', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeMap = {
    xs: 'h-5 w-5 text-[9px]',
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
    xl: 'h-14 w-14 text-base',
  };

  const dims = sizeMap[size] || sizeMap.md;
  const accent =
    SYMBOL_ACCENTS[symbol?.toLowerCase()] || 'from-[#570019]/60 to-[#10070B] text-[#F5F1F2]';

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={`${name} logo`}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${dims} shrink-0 rounded-full border border-[#C8103E]/25 bg-[#10070B] object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={`${name} symbol`}
      className={`${dims} ${accent} flex shrink-0 items-center justify-center rounded-full border border-[#C8103E]/40 bg-gradient-to-br font-mono font-bold uppercase ${className}`}
    >
      {(symbol || '?').slice(0, 3)}
    </div>
  );
}

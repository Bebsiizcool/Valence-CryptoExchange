import { AlertTriangle, Clock, Pause, Play, Radio, RefreshCw } from 'lucide-react';
import { useValence } from '../context/ValenceContext';
import { formatTimestamp } from '../utils/formatters';

/**
 * Visibility of System Status: displays live CoinGecko API connection,
 * auto-polling interval, last synced timestamp, and manual refresh.
 */
export default function MarketStatusBanner({ marketStatus, onRefresh, compact = false }) {
  const { liveAutoRefresh, setLiveAutoRefresh } = useValence();
  const {
    isRefreshing,
    source,
    fetchedAt,
    providerUpdatedAt,
    isSampleFallback,
    hasApiKey,
    pollIntervalMs,
    error,
  } = marketStatus;

  const pollSeconds = Math.round((pollIntervalMs || 10000) / 1000);

  const badge = isSampleFallback
    ? {
        icon: AlertTriangle,
        label: 'Offline Reference Sample Data',
        tone: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
        dot: 'bg-amber-400',
        pulse: false,
      }
    : source === 'stale-cache'
      ? {
          icon: Clock,
          label: 'Cached Snapshot (Rate-Limit Safe)',
          tone: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
          dot: 'bg-amber-400',
          pulse: false,
        }
      : {
          icon: Radio,
          label: hasApiKey
            ? `CoinGecko Live API (${liveAutoRefresh ? `${pollSeconds}s stream` : 'Paused'})`
            : source === 'cache'
              ? 'CoinGecko Public (Cached)'
              : 'CoinGecko Public Feed',
          tone: 'border-[#16C784]/35 bg-[#16C784]/10 text-[#16C784]',
          dot: 'bg-[#16C784]',
          pulse: liveAutoRefresh,
        };

  const StatusIcon = badge.icon;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C8103E]/20 bg-[#10070B]/85 px-4 ${
        compact ? 'py-2' : 'py-2.5'
      }`}
    >
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${badge.tone}`}
        >
          <span className="relative flex h-2 w-2">
            {badge.pulse && (
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${badge.dot}`}
              />
            )}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${badge.dot}`} />
          </span>
          <StatusIcon className="h-3.5 w-3.5" />
          <span>{badge.label}</span>
        </span>

        {fetchedAt && (
          <span className="text-[#A49AA0]">
            Checked: <span className="font-mono text-[#F5F1F2]">{formatTimestamp(fetchedAt)}</span>
            {providerUpdatedAt && (
              <>
                {' '}
                • CoinGecko feed:{' '}
                <span className="font-mono text-[#F5F1F2]">
                  {formatTimestamp(providerUpdatedAt)}
                </span>
              </>
            )}
          </span>
        )}

        {error && <span className="text-amber-300/90">{error}</span>}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLiveAutoRefresh((prev) => !prev)}
          title={liveAutoRefresh ? 'Pause automatic live polling' : 'Resume live price polling'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8103E]/25 bg-[#080508] px-2.5 py-1.5 text-xs font-medium text-[#A49AA0] transition-colors hover:border-[#E52B50]/60 hover:text-[#F5F1F2]"
        >
          {liveAutoRefresh ? (
            <>
              <Pause className="h-3 w-3 text-[#E52B50]" />
              <span>Pause Live</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3 text-[#16C784]" />
              <span>Resume Live</span>
            </>
          )}
        </button>

        {onRefresh && (
          <button
            type="button"
            onClick={() => onRefresh(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8103E]/35 bg-[#570019]/25 px-3 py-1.5 text-xs font-semibold text-[#F5F1F2] transition-colors hover:border-[#E52B50] hover:bg-[#C8103E]/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

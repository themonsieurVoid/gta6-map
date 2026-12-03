import { memo } from 'react'
import { useLang } from '../i18n'

interface Props {
  open: boolean
  playerPos: [number, number] | null
  activeRouteCount: number
  onPickPlayerPos: () => void
  onClearPlayerPos: () => void
  onBuildNearbyLoot: () => void
  onBuildViewportRoute: () => void
  onClearRoute: () => void
  onClose: () => void
}

const RouteModal = memo(function RouteModal({
  open,
  playerPos,
  activeRouteCount,
  onPickPlayerPos,
  onClearPlayerPos,
  onBuildNearbyLoot,
  onBuildViewportRoute,
  onClearRoute,
  onClose,
}: Props) {
  const { t } = useLang()

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={t.routeDialogAria}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[440px] max-h-[85vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">{t.routeTitle}</h2>
            <p className="text-xs text-white/50 mt-0.5">
              {playerPos
                ? t.routePlayerCoords(Math.round(playerPos[0]), Math.round(playerPos[1]))
                : t.routeNoPlayerHint}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Route modes */}
        <div className="overflow-y-auto no-scrollbar px-4 pb-5 space-y-2.5">
          {/* 1. I am here + optional Remove pin button right beside it */}
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={onPickPlayerPos}
              className="flex-1 min-w-0 flex items-start gap-3 p-3.5 rounded-2xl bg-card hover:bg-card/80 border border-white/10 hover:border-accent/70 text-left transition-colors"
            >
              <span className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/50 text-accent flex items-center justify-center shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                  <circle cx="12" cy="12" r="7" />
                </svg>
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-white leading-snug">{t.routeHereTitle}</div>
                <p className="text-xs text-white/60 leading-snug mt-0.5">{t.routeHereDesc}</p>
              </div>
            </button>

            {playerPos && (
              <button
                type="button"
                onClick={onClearPlayerPos}
                title={t.clearPlayerPin}
                className="shrink-0 px-3 rounded-2xl bg-card hover:bg-red-500/15 border border-white/10 hover:border-red-400/50 text-xs font-semibold text-white/75 hover:text-red-300 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
                <span className="whitespace-nowrap">{t.removePinBtn}</span>
              </button>
            )}
          </div>

          {/* 2. Nearby loot */}
          <button
            onClick={onBuildNearbyLoot}
            className="w-full flex items-start gap-3 p-3.5 rounded-2xl bg-card hover:bg-card/80 border border-accent/45 hover:border-accent text-left transition-colors"
          >
            <span className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center shrink-0 shadow-md shadow-accent/30">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="6" cy="19" r="3" />
                <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                <circle cx="18" cy="5" r="3" />
              </svg>
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-white leading-snug">{t.routeLootTitle}</div>
              <p className="text-xs text-white/60 leading-snug mt-0.5">{t.routeLootDesc}</p>
            </div>
          </button>

          {/* 3. Everything visible on screen */}
          <button
            onClick={onBuildViewportRoute}
            className="w-full flex items-start gap-3 p-3.5 rounded-2xl bg-card hover:bg-card/80 border border-white/10 hover:border-accent/70 text-left transition-colors"
          >
            <span className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/50 text-accent flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M7 15l3-4 3 3 4-6" />
              </svg>
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-white leading-snug">{t.routeViewportTitle}</div>
              <p className="text-xs text-white/60 leading-snug mt-0.5">{t.routeViewportDesc}</p>
            </div>
          </button>

          {(playerPos || activeRouteCount > 0) && (
            <div className="flex gap-2 pt-1">
              {playerPos && (
                <button
                  onClick={onClearPlayerPos}
                  className="flex-1 h-10 rounded-xl bg-card border border-white/10 hover:border-white/25 text-xs font-semibold text-white/70 hover:text-white transition-colors"
                >
                  {t.clearPlayerPin}
                </button>
              )}
              {activeRouteCount > 0 && (
                <button
                  onClick={onClearRoute}
                  className="flex-1 h-10 rounded-xl bg-red-500/15 border border-red-500/35 hover:bg-red-500/25 text-xs font-semibold text-red-300 transition-colors"
                >
                  {t.finishRouteCount(activeRouteCount)}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export default RouteModal

import { memo } from 'react'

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
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label="Планировщик маршрута"
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[440px] max-h-[85vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        {/* Шапка */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">Маршрут</h2>
            <p className="text-xs text-white/50 mt-0.5">
              {playerPos
                ? `Персонаж: ${Math.round(playerPos[0])}, ${Math.round(playerPos[1])}`
                : 'Старт от позиции персонажа или центра экрана'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Режимы планировщика */}
        <div className="overflow-y-auto no-scrollbar px-4 pb-5 space-y-2.5">
          {/* 1. Я здесь */}
          <button
            onClick={onPickPlayerPos}
            className="w-full flex items-start gap-3 p-3.5 rounded-2xl bg-card hover:bg-card/80 border border-white/10 hover:border-accent/70 text-left transition-colors"
          >
            <span className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/50 text-accent flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                <circle cx="12" cy="12" r="7" />
              </svg>
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-white leading-snug">
                Я здесь: нажать на карте, где персонаж
              </div>
              <p className="text-xs text-white/60 leading-snug mt-0.5">
                Поставьте пин своей позиции на карте и сразу постройте оптимальный путь от неё.
              </p>
            </div>
          </button>

          {/* 2. Объехать ближайшие: деньги, коллекции, тачки */}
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
              <div className="text-sm font-bold text-white leading-snug">
                Объехать ближайшие: деньги, коллекции, тачки
              </div>
              <p className="text-xs text-white/60 leading-snug mt-0.5">
                Кратчайший маршрут (Nearest Neighbor) через 12 ближайших ненайденных сейфов, денег, коллекций и редких авто.
              </p>
            </div>
          </button>

          {/* 3. Объехать всё видимое на экране (до 30 мест) */}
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
              <div className="text-sm font-bold text-white leading-snug">
                Объехать всё видимое на экране (до 30 мест)
              </div>
              <p className="text-xs text-white/60 leading-snug mt-0.5">
                Собирает до 30 активных ненайденных меток на текущем экране и выстраивает кратчайший порядок обхода.
              </p>
            </div>
          </button>

          {(playerPos || activeRouteCount > 0) && (
            <div className="flex gap-2 pt-1">
              {playerPos && (
                <button
                  onClick={onClearPlayerPos}
                  className="flex-1 h-10 rounded-xl bg-card border border-white/10 hover:border-white/25 text-xs font-semibold text-white/70 hover:text-white transition-colors"
                >
                  Убрать пин «Я здесь»
                </button>
              )}
              {activeRouteCount > 0 && (
                <button
                  onClick={onClearRoute}
                  className="flex-1 h-10 rounded-xl bg-red-500/15 border border-red-500/35 hover:bg-red-500/25 text-xs font-semibold text-red-300 transition-colors"
                >
                  Завершить маршрут ({activeRouteCount})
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

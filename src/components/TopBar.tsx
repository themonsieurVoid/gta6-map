import { memo } from 'react'
import type { QuickKey } from '../types'
export type { QuickKey }

export const QUICK_FILTERS: { key: QuickKey; label: string }[] = [
  { key: 'video', label: 'С видео' },
  { key: 'cars', label: 'Машины' },
  { key: 'money', label: 'Деньги' },
  { key: 'weapons', label: 'Оружие' },
]

interface Props {
  query: string
  onQuery: (q: string) => void
  activeFilters: number
  onOpenFilters: () => void
  foundCount: number
  total: number
  chapterLabel: string | null
  onOpenChapter: () => void
  quick: Set<QuickKey>
  onToggleQuick: (k: QuickKey) => void
}

const TopBar = memo(function TopBar({
  query,
  onQuery,
  activeFilters,
  onOpenFilters,
  foundCount,
  total,
  chapterLabel,
  onOpenChapter,
  quick,
  onToggleQuick,
}: Props) {
  const chip = 'shrink-0 px-3.5 h-9 rounded-full text-sm font-medium border transition-colors whitespace-nowrap'
  return (
    <div className="absolute top-0 inset-x-0 z-[600] px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))] pointer-events-none">
      <div className="max-w-2xl mx-auto pointer-events-auto">
        <div className="flex items-center gap-2 h-12 rounded-2xl bg-[#1A1525]/95 border border-white/10 pl-2 pr-1.5 shadow-xl shadow-black/50">
          <span className="px-2.5 py-1 rounded-lg bg-accent text-white text-xs font-extrabold tracking-wider">GTA 6</span>
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Сейф, тачки, район..."
            className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-white/40"
          />
          {query && (
            <button className="text-white/50 px-1" aria-label="Очистить" onClick={() => onQuery('')}>✕</button>
          )}
          <button
            onClick={onOpenFilters}
            aria-label="Фильтры"
            className="relative w-9 h-9 rounded-xl bg-card flex items-center justify-center hover:bg-accent/30"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            {activeFilters > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-accent text-[11px] font-bold flex items-center justify-center">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar pb-1">
          <span className={`${chip} bg-[#1A1525]/95 border-accent/50 text-white flex items-center`}>
            Нашёл <b className="mx-1 text-accent">{foundCount}</b> из {total}
          </span>
          <button
            onClick={onOpenChapter}
            className={`${chip} flex items-center gap-1.5 ${
              chapterLabel
                ? 'bg-[#1A1525]/95 border-accent text-white hover:bg-accent/20'
                : 'bg-[#1A1525]/95 border-accent/55 text-white/90 hover:border-accent'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>{chapterLabel ?? 'Моя глава'}</span>
            <span className="text-accent text-xs leading-none">▾</span>
          </button>
          {QUICK_FILTERS.map((q) => {
            const on = quick.has(q.key)
            return (
              <button
                key={q.key}
                onClick={() => onToggleQuick(q.key)}
                className={`${chip} ${on ? 'bg-accent border-accent text-white' : 'bg-[#1A1525]/95 border-white/10 text-white/80 hover:border-accent/60'}`}
              >
                {q.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
})

export default TopBar

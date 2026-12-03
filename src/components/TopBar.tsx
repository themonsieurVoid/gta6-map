import { memo } from 'react'
import { useLang } from '../i18n'
import type { QuickKey } from '../types'
import type { SyncStatus } from './SyncModal'
export type { QuickKey }

interface Props {
  query: string
  onQuery: (q: string) => void
  activeFilters: number
  onOpenFilters: () => void
  syncCode: string | null
  syncStatus: SyncStatus
  onOpenSync: () => void
  foundCount: number
  total: number
  onOpenFound: () => void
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
  syncCode,
  syncStatus,
  onOpenSync,
  foundCount,
  total,
  onOpenFound,
  chapterLabel,
  onOpenChapter,
  quick,
  onToggleQuick,
}: Props) {
  const { lang, setLang, t } = useLang()

  const quickFilters: { key: QuickKey; label: string }[] = [
    { key: 'video', label: t.quickVideo },
    { key: 'cars', label: t.quickCars },
    { key: 'money', label: t.quickMoney },
    { key: 'weapons', label: t.quickWeapons },
  ]

  const chip = 'shrink-0 px-3.5 h-9 rounded-full text-sm font-medium border transition-colors whitespace-nowrap'

  return (
    <div className="absolute top-0 inset-x-0 z-[600] px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))] pointer-events-none">
      <div className="max-w-2xl mx-auto pointer-events-auto">
        <div className="flex items-center gap-1.5 sm:gap-2 h-12 rounded-2xl bg-[#1A1525]/95 border border-white/10 pl-2 pr-1.5 shadow-xl shadow-black/50">
          <span className="px-2 sm:px-2.5 py-1 rounded-lg bg-accent text-white text-[11px] sm:text-xs font-extrabold tracking-wider shrink-0">
            GTA 6
          </span>
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-white/40"
          />
          {query && (
            <button className="text-white/50 px-1 shrink-0" aria-label={t.clearSearch} onClick={() => onQuery('')}>
              ✕
            </button>
          )}

          {/* Кнопка облачной синхронизации */}
          <button
            type="button"
            onClick={onOpenSync}
            aria-label={t.syncAria}
            title={syncCode ? `${t.syncAria}: ${syncCode}` : t.syncAria}
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              syncCode
                ? 'bg-card border-accent/60 text-white hover:bg-accent/25'
                : 'bg-card border-white/10 text-white/80 hover:text-white hover:border-accent/60'
            }`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            </svg>
            {syncCode && (
              <span
                className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1A1525] ${
                  syncStatus === 'syncing'
                    ? 'bg-amber-400'
                    : syncStatus === 'error'
                      ? 'bg-red-400'
                      : 'bg-emerald-400'
                }`}
              />
            )}
          </button>

          {/* Переключатель языка EN | RU */}
          <div
            role="group"
            aria-label={t.langToggleAria}
            className="shrink-0 flex items-center h-9 rounded-xl bg-card border border-white/10 p-0.5 text-[11px] font-bold"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 h-full rounded-[9px] transition-colors ${
                lang === 'en' ? 'bg-accent text-white shadow-sm' : 'text-white/60 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('ru')}
              aria-pressed={lang === 'ru'}
              className={`px-2 h-full rounded-[9px] transition-colors ${
                lang === 'ru' ? 'bg-accent text-white shadow-sm' : 'text-white/60 hover:text-white'
              }`}
            >
              RU
            </button>
          </div>

          <button
            onClick={onOpenFilters}
            aria-label={t.filtersAria}
            className="relative w-9 h-9 rounded-xl bg-card flex items-center justify-center hover:bg-accent/30 shrink-0"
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
          <button
            type="button"
            onClick={onOpenFound}
            aria-label={t.openFoundAria}
            className={`${chip} bg-[#1A1525]/95 border-accent/55 hover:border-accent hover:bg-accent/15 text-white flex items-center gap-1 cursor-pointer`}
          >
            <span>{t.foundPrefix}</span>
            <b className="text-accent tabular-nums">{foundCount}</b>
            <span>{t.foundOf}</span>
            <span className="tabular-nums">{total}</span>
            <span className="text-accent text-xs leading-none ml-0.5">▾</span>
          </button>
          <button
            onClick={onOpenChapter}
            className={`${chip} flex items-center gap-1.5 ${
              chapterLabel
                ? 'bg-[#1A1525]/95 border-accent text-white hover:bg-accent/20'
                : 'bg-[#1A1525]/95 border-accent/55 text-white/90 hover:border-accent'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
            <span>{chapterLabel ?? t.myChapter}</span>
            <span className="text-accent text-xs leading-none">▾</span>
          </button>
          {quickFilters.map((q) => {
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

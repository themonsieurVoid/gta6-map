import { memo, useEffect, useMemo, useState } from 'react'
import { CATEGORY_BY_ID, CUSTOM_CATEGORY } from '../data/categories'
import { getCategoryName, getMarkerTitle, useLang } from '../i18n'
import type { MarkerData } from '../types'

interface Props {
  open: boolean
  foundMarkers: MarkerData[]
  totalBuiltIn: number
  foundBuiltInCount: number
  onShowOnMap: (m: MarkerData) => void
  onUnmark: (id: string) => void
  onClose: () => void
}

const FoundMarkersModal = memo(function FoundMarkersModal({
  open,
  foundMarkers,
  totalBuiltIn,
  foundBuiltInCount,
  onShowOnMap,
  onUnmark,
  onClose,
}: Props) {
  const { lang, t } = useLang()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<string>('all')

  useEffect(() => {
    if (open) {
      setSearch('')
      setCatFilter('all')
    }
  }, [open])

  // Categories present among currently found markers, sorted by count desc
  const categoryStats = useMemo(() => {
    const counts = new Map<string, number>()
    for (const m of foundMarkers) {
      counts.set(m.category, (counts.get(m.category) ?? 0) + 1)
    }
    return [...counts.entries()]
      .map(([id, count]) => ({
        id,
        count,
        cat: id === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[id],
      }))
      .sort((a, b) => b.count - a.count)
  }, [foundMarkers])

  // Reset category filter if the last marker in that category was unmarked
  useEffect(() => {
    if (catFilter !== 'all' && !categoryStats.some((c) => c.id === catFilter)) {
      setCatFilter('all')
    }
  }, [catFilter, categoryStats])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return foundMarkers.filter((m) => {
      if (catFilter !== 'all' && m.category !== catFilter) return false
      if (!q) return true
      const cat = m.category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[m.category]
      const catNames = cat ? `${cat.name_en} ${cat.name_ru}` : ''
      const hay = `${m.title_en} ${m.title_ru} ${m.district ?? ''} ${m.county ?? ''} ${catNames}`
      return hay.toLowerCase().includes(q)
    })
  }, [foundMarkers, catFilter, search])

  if (!open) return null

  const pct = totalBuiltIn > 0 ? Math.min(100, (foundBuiltInCount / totalBuiltIn) * 100) : 0
  const locale = lang === 'ru' ? 'ru-RU' : 'en-US'
  const progressText = `${foundBuiltInCount.toLocaleString(locale)} / ${totalBuiltIn.toLocaleString(locale)}`

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={t.foundModalTitle}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[520px] max-h-[86vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20 shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-white leading-tight">{t.foundModalTitle}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-accent tabular-nums">{progressText}</span>
              <span className="text-[11px] text-white/45 tabular-nums">({pct.toFixed(1)}%)</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center shrink-0 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Progress bar */}
        <div className="px-5 pb-3 shrink-0">
          <div className="h-1.5 w-full rounded-full bg-card overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Search + Category filter pills (only when at least 1 marker is found) */}
        {foundMarkers.length > 0 && (
          <div className="px-5 pb-3 space-y-2 shrink-0">
            <div className="flex items-center gap-2 h-10 px-3 rounded-xl bg-card border border-white/10 focus-within:border-accent">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white/45 shrink-0"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.foundSearchPlaceholder}
                className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder:text-white/40"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={t.clearSearch}
                  className="text-white/50 hover:text-white text-xs px-1"
                >
                  ✕
                </button>
              )}
            </div>

            {categoryStats.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={`shrink-0 px-2.5 h-8 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                    catFilter === 'all'
                      ? 'bg-accent border-accent text-white'
                      : 'bg-card border-white/10 text-white/75 hover:border-accent/60 hover:text-white'
                  }`}
                >
                  {t.foundAllCategories} ({foundMarkers.length})
                </button>
                {categoryStats.map(({ id, count, cat }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCatFilter(id)}
                    className={`shrink-0 px-2.5 h-8 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      catFilter === id
                        ? 'bg-accent border-accent text-white'
                        : 'bg-card border-white/10 text-white/75 hover:border-accent/60 hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">{cat?.icon ?? '•'}</span>
                    <span>{getCategoryName(cat, lang)}</span>
                    <span className="opacity-70 tabular-nums">{count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* List / Empty states */}
        <div className="overflow-y-auto no-scrollbar px-5 pb-5 flex-1">
          {foundMarkers.length === 0 ? (
            <div className="rounded-2xl bg-card/75 border border-white/10 px-5 py-9 text-center space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-accent/15 border border-accent/40 text-accent flex items-center justify-center text-xl font-black">
                ✓
              </div>
              <div className="text-sm font-bold text-white">{t.foundEmptyTitle}</div>
              <p className="text-xs text-white/60 leading-relaxed max-w-xs mx-auto">{t.foundEmptyHint}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-card/75 border border-white/10 px-5 py-8 text-center space-y-3">
              <p className="text-xs text-white/65">{t.foundNoFilterMatches}</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCatFilter('all')
                }}
                className="px-3.5 h-8 rounded-xl bg-accent/20 hover:bg-accent border border-accent/60 text-accent hover:text-white text-xs font-semibold transition-colors"
              >
                {t.foundResetFilters}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((m) => {
                const cat = m.category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[m.category]
                const catColor = cat?.color ?? '#EB1E8A'
                const catName = getCategoryName(cat, lang)
                const locationText = (() => {
                  const d = m.district?.trim()
                  const c = m.county?.trim()
                  if (d && c && d.toLowerCase() !== c.toLowerCase()) return `${d}, ${c}`
                  return d || c || null
                })()

                return (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-card/85 border border-white/10 hover:border-white/20 p-3 flex items-center gap-3 transition-colors"
                  >
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0"
                      style={{ background: catColor, boxShadow: `0 0 8px ${catColor}66` }}
                    >
                      {cat?.icon ?? '•'}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-white truncate leading-snug">
                        {getMarkerTitle(m, lang)}
                      </div>
                      <div className="text-[11px] text-white/55 truncate mt-0.5">
                        {catName}
                        {locationText ? ` · ${locationText}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onShowOnMap(m)}
                        className="px-2.5 h-8 rounded-xl bg-accent hover:brightness-110 text-white text-xs font-semibold whitespace-nowrap transition-all"
                      >
                        {t.foundShowOnMap}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUnmark(m.id)}
                        className="px-2.5 h-8 rounded-xl bg-[#1A1525] border border-white/15 hover:border-red-400/60 text-white/75 hover:text-red-400 text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        {t.foundUnmark}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export default FoundMarkersModal

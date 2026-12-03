import { memo } from 'react'
import { CHAPTER_BY_ID, CHAPTERS, type ChapterId } from '../data/chapters'
import { useLang } from '../i18n'

interface Props {
  open: boolean
  chapterId: ChapterId | null
  onSelectChapter: (id: ChapterId) => void
  onResetChapter: () => void
  onJumpToMarker: (markerId: string) => void
  onClose: () => void
}

const ChapterModal = memo(function ChapterModal({
  open,
  chapterId,
  onSelectChapter,
  onResetChapter,
  onJumpToMarker,
  onClose,
}: Props) {
  const { lang, t } = useLang()

  if (!open) return null

  const active = CHAPTER_BY_ID[chapterId ?? 'ch1']
  const activeTitle = lang === 'en' ? active.title_en : active.title_ru
  const activeSubtitle = lang === 'en' ? active.subtitle_en : active.subtitle_ru
  const activeDesc = lang === 'en' ? active.description_en : active.description_ru
  const activeAreas = lang === 'en' ? active.unlockedAreas_en : active.unlockedAreas_ru
  const activeMissablesHeading = lang === 'en' ? active.missablesHeading_en : active.missablesHeading_ru

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={t.chapterDialogAria}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[500px] max-h-[86vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">{t.myChapter}</h2>
            <p className="text-xs text-white/50 mt-0.5">{t.chapterSubtitle}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Chapter selector (Chapters 1–5 + Freeplay) */}
        <div className="flex gap-1.5 px-5 pb-3 overflow-x-auto no-scrollbar shrink-0">
          {CHAPTERS.map((ch) => {
            const isSelected = active.id === ch.id && chapterId !== null
            const isViewing = active.id === ch.id
            return (
              <button
                key={ch.id}
                onClick={() => onSelectChapter(ch.id)}
                className={`shrink-0 px-3 h-9 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-accent border-accent text-white shadow-md shadow-accent/30'
                    : isViewing
                      ? 'bg-accent/20 border-accent/70 text-white'
                      : 'bg-card border-white/10 text-white/75 hover:border-accent/60 hover:text-white'
                }`}
              >
                {lang === 'en' ? ch.shortLabel_en : ch.shortLabel_ru}
              </button>
            )
          })}
        </div>

        {/* Chapter content */}
        <div className="overflow-y-auto no-scrollbar px-5 pb-5 space-y-4">
          {/* Status & unlocked regions */}
          <div className="rounded-2xl bg-card border border-white/10 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">{activeTitle}</h3>
                <p className="text-xs text-white/55 mt-0.5">{activeSubtitle}</p>
              </div>
              {chapterId === null && (
                <button
                  onClick={() => onSelectChapter(active.id)}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-accent text-white text-[11px] font-semibold hover:brightness-110"
                >
                  {t.selectChapterBtn}
                </button>
              )}
            </div>
            <p className="text-[13px] text-white/80 leading-snug mt-2.5">{activeDesc}</p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {activeAreas.map((area) => (
                <span
                  key={area}
                  className="px-2 py-0.5 rounded-full bg-[#1A1525] border border-white/10 text-[11px] text-white/75"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Best money methods */}
          <div>
            <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent mb-2">
              {t.bestMoneyHeading}
            </div>
            <div className="space-y-2">
              {active.bestMoney.map((tip) => (
                <div
                  key={tip.title_en}
                  className="rounded-2xl bg-card/85 border border-white/10 p-3 flex items-start gap-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-white">
                      {lang === 'en' ? tip.title_en : tip.title_ru}
                    </div>
                    <p className="text-xs text-white/65 leading-snug mt-0.5">
                      {lang === 'en' ? tip.description_en : tip.description_ru}
                    </p>
                  </div>
                  {tip.markerId && (
                    <button
                      onClick={() => onJumpToMarker(tip.markerId!)}
                      className="shrink-0 px-2.5 h-8 rounded-xl bg-accent/15 hover:bg-accent border border-accent/60 text-accent hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {t.onMapBtn}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Missables / 100% Freeplay checklist */}
          <div>
            <div
              className={`text-[11px] font-extrabold tracking-widest uppercase mb-2 ${
                active.id === 'freeplay' ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {activeMissablesHeading}
            </div>
            <div className="space-y-2">
              {active.missables.map((item) => (
                <div
                  key={item.markerId}
                  className={`rounded-2xl bg-card/85 border p-3 flex items-start gap-2.5 ${
                    active.id === 'freeplay' ? 'border-emerald-400/25' : 'border-amber-400/25'
                  }`}
                >
                  <span
                    className={`text-sm leading-5 shrink-0 ${
                      active.id === 'freeplay' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                    aria-hidden="true"
                  >
                    {active.id === 'freeplay' ? '✓' : '⚠'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-white">
                      {lang === 'en' ? item.title_en : item.title_ru}
                    </div>
                    <p className="text-xs text-white/65 leading-snug mt-0.5">
                      {lang === 'en' ? item.description_en : item.description_ru}
                    </p>
                  </div>
                  <button
                    onClick={() => onJumpToMarker(item.markerId)}
                    className="shrink-0 px-2.5 h-8 rounded-xl bg-accent hover:brightness-110 text-white text-xs font-semibold transition-all whitespace-nowrap"
                  >
                    {t.onMapBtn}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {chapterId !== null && (
            <button
              onClick={onResetChapter}
              className="w-full h-9 rounded-xl bg-card border border-white/10 hover:border-white/25 text-xs font-medium text-white/60 hover:text-white transition-colors"
            >
              {t.resetChapterBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  )
})

export default ChapterModal

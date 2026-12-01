import { memo, useEffect, useState } from 'react'
import { CATEGORY_BY_ID, CUSTOM_CATEGORY, GROUP_BY_ID } from '../data/categories'
import MiniMapPreview from './MiniMapPreview'
import type { MarkerData } from '../types'

interface Props {
  marker: MarkerData
  found: boolean
  categoryIndex: number
  categoryTotal: number
  isRouteStart: boolean
  isRouteEnd: boolean
  onPrevInCategory: () => void
  onNextInCategory: () => void
  onToggleFound: () => void
  onShare: () => void
  onSetRouteStart: () => void
  onSetRouteEnd: () => void
  onClose: () => void
  onDelete?: () => void
}

const MarkerCard = memo(function MarkerCard({
  marker,
  found,
  categoryIndex,
  categoryTotal,
  isRouteStart,
  isRouteEnd,
  onPrevInCategory,
  onNextInCategory,
  onToggleFound,
  onShare,
  onSetRouteStart,
  onSetRouteEnd,
  onClose,
  onDelete,
}: Props) {
  const cat = marker.category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[marker.category]
  const groupName =
    marker.category === 'custom'
      ? 'МОИ МЕТКИ'
      : (GROUP_BY_ID[cat?.group ?? 'single']?.name ?? 'ПРОЧЕЕ').toUpperCase()
  const catName = cat?.name ?? 'Локация'
  const catColor = cat?.color ?? '#EB1E8A'
  const catIcon = cat?.icon ?? '•'

  const showOriginalTitle = Boolean(
    marker.originalTitle &&
      marker.originalTitle.trim().toLowerCase() !== catName.trim().toLowerCase() &&
      marker.originalTitle.trim().toLowerCase() !== marker.title.trim().toLowerCase(),
  )

  const hasMedia = Boolean(marker.image || marker.video || marker.hasVideo)
  const [viewMode, setViewMode] = useState<'map' | 'media'>('map')
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setViewMode('map')
    setImgError(false)
  }, [marker.id])

  const navDisabled = categoryTotal <= 1

  return (
    <div
      className="fixed z-[900] bottom-0 inset-x-0 md:inset-x-auto md:left-4 md:bottom-4 md:w-[392px] pointer-events-auto"
      role="dialog"
      aria-label={marker.title}
    >
      <div className="bg-[#1A1525]/95 border border-white/10 rounded-t-3xl md:rounded-3xl shadow-2xl shadow-black/80 max-h-[82vh] md:max-h-[calc(100vh-8.5rem)] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Компактная ручка мобильной шторки */}
        <div className="md:hidden pt-2 pb-0.5 flex justify-center shrink-0">
          <div className="h-1 w-9 rounded-full bg-white/20" />
        </div>

        <div className="overflow-y-auto no-scrollbar px-4 pt-2 md:pt-3.5 pb-3.5 space-y-2.5">
          {/* 1. Шапка: иконка + ГРУППА · ПОДКАТЕГОРИЯ + закрыть */}
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] shrink-0"
              style={{ background: catColor, boxShadow: `0 0 8px ${catColor}80` }}
            >
              {catIcon}
            </span>
            <span className="flex-1 min-w-0 text-[11px] font-bold tracking-wider uppercase text-white/65 truncate">
              {groupName} · {catName}
            </span>
            <button
              onClick={onClose}
              aria-label="Закрыть"
              className="w-7 h-7 rounded-full bg-card text-white/75 hover:text-white hover:bg-accent/30 flex items-center justify-center shrink-0 transition-colors"
            >
              ×
            </button>
          </div>

          {/* 2. Заголовок и капсула района */}
          <div>
            <h3 className="text-lg font-bold leading-tight text-white">{marker.title}</h3>
            {showOriginalTitle && (
              <p className="text-xs text-white/45 mt-0.5">{marker.originalTitle}</p>
            )}
            {marker.district && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-card border border-white/10 text-[11px] font-medium text-white/85">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#EB1E8A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{marker.district}</span>
              </div>
            )}
          </div>

          {/* 3. Превью локации (120px) */}
          <div className="relative h-[120px] rounded-2xl overflow-hidden border border-white/10 bg-[#3090B0]">
            {viewMode === 'map' || !hasMedia ? (
              <MiniMapPreview coords={marker.coords} color={catColor} icon={catIcon} />
            ) : marker.image && !imgError ? (
              <div className="relative w-full h-full">
                <img
                  src={marker.image}
                  alt={marker.title}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
                {marker.video && (
                  <a
                    href={marker.video}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-accent text-white text-xs font-semibold shadow-lg hover:brightness-110"
                  >
                    ▶ Открыть видео
                  </a>
                )}
              </div>
            ) : marker.video ? (
              <div className="w-full h-full bg-card flex flex-col items-center justify-center gap-1.5 p-3 text-center">
                <span className="text-xs text-white/60">Видео-гайд по локации</span>
                <a
                  href={marker.video}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-xl bg-accent text-white text-xs font-semibold shadow-lg hover:brightness-110"
                >
                  ▶ Смотреть видео
                </a>
              </div>
            ) : (
              <div className="w-full h-full bg-card flex items-center justify-center text-xs text-white/45 px-4 text-center">
                ▶ Медиа-материалы недоступны
              </div>
            )}

            {hasMedia && (
              <div className="absolute top-1.5 right-1.5 z-[500] flex items-center rounded-full bg-[#1A1525]/95 border border-white/15 p-0.5 text-[11px] font-semibold shadow-lg">
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    viewMode === 'map' ? 'bg-accent text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  Карта
                </button>
                <button
                  onClick={() => setViewMode('media')}
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    viewMode === 'media' ? 'bg-accent text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {marker.video ? 'Видео' : 'Фото'}
                </button>
              </div>
            )}
          </div>

          {/* 4. Описание напрямую на фоне шторки (без внешней рамки) */}
          <div className="px-0.5">
            <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent">ГДЕ</div>
            <p className="text-[13px] text-white/80 leading-snug mt-0.5">{marker.description}</p>
          </div>

          {/* 5. Навигация по категории */}
          <div className="flex items-center justify-between gap-1 rounded-xl bg-card border border-white/10 p-0.5">
            <button
              onClick={onPrevInCategory}
              disabled={navDisabled}
              aria-label="Предыдущая точка в категории"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              ‹
            </button>
            <div className="flex-1 min-w-0 text-center text-xs font-medium text-white/85 truncate px-1">
              {catName} · <span className="text-white font-semibold tabular-nums">{categoryIndex}</span> из{' '}
              <span className="tabular-nums">{categoryTotal}</span>
            </div>
            <button
              onClick={onNextInCategory}
              disabled={navDisabled}
              aria-label="Следующая точка в категории"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              ›
            </button>
          </div>

          {/* 6. Сетка кнопок действий (2 колонки) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onToggleFound}
              className={`h-10 rounded-xl text-[13px] font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                found
                  ? 'bg-accent/20 border-accent text-white'
                  : 'bg-card border-white/10 text-white/90 hover:border-accent/60'
              }`}
            >
              {found ? (
                <>
                  <span>Найдено</span>
                  <span className="text-accent font-black">✓</span>
                </>
              ) : (
                <span>Нашёл?</span>
              )}
            </button>

            <button
              onClick={onShare}
              className="h-10 rounded-xl text-[13px] font-semibold bg-card border border-white/10 text-white/90 hover:border-accent/60 active:bg-accent/20 flex items-center justify-center gap-1.5 transition-colors"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              <span>Поделиться</span>
            </button>

            <button
              onClick={onSetRouteEnd}
              className={`h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                isRouteEnd
                  ? 'bg-accent text-white ring-2 ring-white/80'
                  : 'bg-accent text-white hover:brightness-110 active:scale-[0.98]'
              }`}
            >
              <span>{isRouteEnd ? 'Точка B ✓' : 'Маршрут сюда'}</span>
            </button>

            <button
              onClick={onSetRouteStart}
              className={`h-10 rounded-xl text-[13px] font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                isRouteStart
                  ? 'bg-card border-accent text-accent'
                  : 'bg-card border-white/10 text-white/90 hover:border-accent/60'
              }`}
            >
              <span>{isRouteStart ? 'Точка A ✓' : 'Отсюда'}</span>
            </button>
          </div>

          {onDelete && (
            <button
              onClick={onDelete}
              className="w-full h-9 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-colors"
            >
              Удалить мою метку
            </button>
          )}
        </div>
      </div>
    </div>
  )
})

export default MarkerCard

import { memo, useEffect, useState } from 'react'
import { CATEGORY_BY_ID, CUSTOM_CATEGORY, GROUP_BY_ID } from '../data/categories'
import MiniMapPreview from './MiniMapPreview'
import type { MarkerData } from '../types'

export interface NearbyItem {
  marker: MarkerData
  distance: number
}

interface Props {
  marker: MarkerData
  found: boolean
  categoryIndex: number
  categoryTotal: number
  nearbyMarkers: NearbyItem[]
  moreInCategory: NearbyItem[]
  isRouteStart: boolean
  isRouteEnd: boolean
  onPrevInCategory: () => void
  onNextInCategory: () => void
  onSelectOther: (m: MarkerData) => void
  onCopyCoords: (text: string) => void
  onToggleFound: () => void
  onShare: () => void
  onSetRouteStart: () => void
  onSetRouteEnd: () => void
  onClose: () => void
  onDelete?: () => void
}

function fmtDist(meters: number): string {
  const m = Math.round(meters)
  if (m >= 1000) return `${(m / 1000).toFixed(1)} км`
  return `${m} м`
}

const MarkerCard = memo(function MarkerCard({
  marker,
  found,
  categoryIndex,
  categoryTotal,
  nearbyMarkers,
  moreInCategory,
  isRouteStart,
  isRouteEnd,
  onPrevInCategory,
  onNextInCategory,
  onSelectOther,
  onCopyCoords,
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

  const locationLabel = (() => {
    const d = marker.district?.trim()
    const c = marker.county?.trim()
    if (d && c && d.toLowerCase() !== c.toLowerCase()) return `${d}, ${c}`
    return d || c || null
  })()

  const gameY = Math.round(marker.coords[0])
  const gameX = Math.round(marker.coords[1])
  const coordsText = `${gameY}, ${gameX}`

  const photoList = (() => {
    const urls: string[] = []
    if (marker.image) urls.push(marker.image)
    if (Array.isArray(marker.images)) {
      for (const u of marker.images) {
        if (u && !urls.includes(u)) urls.push(u)
      }
    }
    return urls
  })()

  const hasMedia = Boolean(photoList.length > 0 || marker.video || marker.hasVideo)
  const [viewMode, setViewMode] = useState<'map' | 'media'>('map')
  const [photoIdx, setPhotoIdx] = useState(0)
  const [imgError, setImgError] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)

  const currentPhoto = photoList[photoIdx] ?? null

  useEffect(() => {
    setViewMode('map')
    setPhotoIdx(0)
    setImgError(false)
    setMoreOpen(false)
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

        <div className="overflow-y-auto no-scrollbar px-4 pt-2 md:pt-3.5 pb-4 space-y-2.5">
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

          {/* 2. Заголовок, привязка Район, Округ и плашка координат */}
          <div>
            <h3 className="text-lg font-bold leading-tight text-white">{marker.title}</h3>
            {showOriginalTitle && (
              <p className="text-xs text-white/45 mt-0.5">{marker.originalTitle}</p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {locationLabel && (
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-card border border-white/10 text-[11px] font-medium text-white/85">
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
                  <span>{locationLabel}</span>
                </div>
              )}

              <button
                onClick={() => onCopyCoords(coordsText)}
                title="Скопировать игровые координаты"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-card/80 hover:bg-card border border-white/10 hover:border-accent/60 text-[11px] font-mono text-white/75 hover:text-white transition-colors"
              >
                <span className="font-sans text-white/50">Координаты:</span>
                <span className="tabular-nums">{coordsText}</span>
              </button>
            </div>
          </div>

          {/* 3. Превью локации (120px) */}
          <div className="relative h-[120px] rounded-2xl overflow-hidden border border-white/10 bg-[var(--ocean-color,#3090B0)]">
            {viewMode === 'map' || !hasMedia ? (
              <MiniMapPreview coords={marker.coords} category={marker.category} color={catColor} />
            ) : currentPhoto && !imgError ? (
              <div className="relative w-full h-full bg-[#0f0b18]">
                <a href={currentPhoto} target="_blank" rel="noreferrer" title="Открыть фото в полном размере" className="block w-full h-full">
                  <img
                    src={currentPhoto}
                    alt={marker.title}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                </a>
                {photoList.length > 1 && (
                  <>
                    <button
                      onClick={() => {
                        setImgError(false)
                        setPhotoIdx((i) => (i - 1 + photoList.length) % photoList.length)
                      }}
                      aria-label="Предыдущее фото"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#1A1525]/90 border border-white/15 text-white flex items-center justify-center hover:bg-accent"
                    >
                      ‹
                    </button>
                    <button
                      onClick={() => {
                        setImgError(false)
                        setPhotoIdx((i) => (i + 1) % photoList.length)
                      }}
                      aria-label="Следующее фото"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#1A1525]/90 border border-white/15 text-white flex items-center justify-center hover:bg-accent"
                    >
                      ›
                    </button>
                    <span className="absolute bottom-1.5 right-2 px-2 py-0.5 rounded-full bg-[#1A1525]/90 border border-white/15 text-[10px] font-bold text-white tabular-nums">
                      {photoIdx + 1} / {photoList.length}
                    </span>
                  </>
                )}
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
                ▶ Не удалось загрузить изображение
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
                  {photoList.length > 0 ? 'Фото' : 'Видео'}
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

          {/* 7. Секция «Рядом» (6 ближайших маркеров) */}
          {nearbyMarkers.length > 0 && (
            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent mb-2">Рядом</div>
              <div className="space-y-1.5">
                {nearbyMarkers.map(({ marker: nm, distance }) => {
                  const ncat = nm.category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[nm.category]
                  return (
                    <button
                      key={nm.id}
                      onClick={() => onSelectOther(nm)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-card/75 hover:bg-card border border-white/5 hover:border-accent/50 text-left transition-colors"
                    >
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0"
                        style={{ background: ncat?.color ?? '#EB1E8A' }}
                      >
                        {ncat?.icon ?? '•'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold text-white truncate leading-tight">{nm.title}</div>
                        <div className="text-[11px] text-white/55 truncate mt-0.5">
                          {ncat?.name ?? 'Локация'}
                          {nm.district ? ` · ${nm.district}` : ''}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-white/50 tabular-nums shrink-0">
                        {fmtDist(distance)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 8. Сворачиваемая секция «Ещё в категории «{Категория}»» */}
          {moreInCategory.length > 0 && (
            <div className="pt-1">
              <button
                onClick={() => setMoreOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-card border border-white/10 hover:border-accent/50 text-left transition-colors"
              >
                <span className="text-xs font-semibold text-white/90 truncate">
                  Ещё в категории «{catName}»
                </span>
                <span className="flex items-center gap-1.5 text-xs text-white/55 shrink-0">
                  <span className="tabular-nums">{moreInCategory.length}</span>
                  <span>{moreOpen ? '▾' : '▸'}</span>
                </span>
              </button>

              {moreOpen && (
                <div className="mt-1.5 max-h-56 overflow-y-auto no-scrollbar space-y-1 pr-0.5">
                  {moreInCategory.map(({ marker: cm, distance }) => (
                    <button
                      key={cm.id}
                      onClick={() => onSelectOther(cm)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-card/65 hover:bg-card border border-white/5 hover:border-accent/50 text-left transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-white truncate">{cm.title}</div>
                        {cm.district && (
                          <div className="text-[11px] text-white/50 truncate">
                            {cm.district}
                            {cm.county && cm.county !== cm.district ? `, ${cm.county}` : ''}
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-white/45 tabular-nums shrink-0">{fmtDist(distance)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export default MarkerCard

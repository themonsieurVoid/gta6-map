import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import MapView from './components/MapView'
import MapControls from './components/MapControls'
import TopBar, { type QuickKey } from './components/TopBar'
import FilterPanel from './components/FilterPanel'
import ChapterModal from './components/ChapterModal'
import CustomMarkerModal, { type CustomMarkerDraft } from './components/CustomMarkerModal'
import RouteModal from './components/RouteModal'
import MarkerCard, { type NearbyItem } from './components/MarkerCard'
import { METERS_PER_PX } from './config/mapConfig'
import { CATEGORIES, CATEGORY_BY_ID } from './data/categories'
import { CHAPTER_BY_ID, CHAPTER_STORAGE_KEY, type ChapterId } from './data/chapters'
import { MARKERS } from './data/markers'
import {
  buildNearbyLootRoute,
  buildViewportRoute,
  formatMeters,
  nearestNeighborOrder,
  routeLengthMeters,
} from './utils/routePlanner'
import { buildMapUrl, parseMapUrl, replaceMapUrl } from './utils/urlSync'
import type { MarkerData } from './types'

const ALL_IDS = [...CATEGORIES.map((c) => c.id), 'custom']
const FOUND_KEY = 'gta6map.found'
const CUSTOM_KEY = 'gta6map.custom'
const PLAYER_POS_KEY = 'gta6map.playerPos'

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function formatDistance(a: [number, number], b: [number, number]): string {
  const px = Math.hypot(a[0] - b[0], a[1] - b[1])
  const meters = Math.round(px * METERS_PER_PX)
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} км`
  return `${meters} м`
}

export default function App() {
  const initialUrl = useMemo(() => parseMapUrl(), [])
  const [map, setMap] = useState<L.Map | null>(null)
  const [query, setQuery] = useState('')
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(ALL_IDS))
  const [quick, setQuick] = useState<Set<QuickKey>>(() => new Set())
  const [hideFound, setHideFound] = useState(false)
  const [found, setFound] = useState<Set<string>>(() => new Set(load<string[]>(FOUND_KEY, [])))
  const [custom, setCustom] = useState<MarkerData[]>(() => load<MarkerData[]>(CUSTOM_KEY, []))
  const [chapterId, setChapterId] = useState<ChapterId | null>(() => {
    const saved = load<string | null>(CHAPTER_STORAGE_KEY, null)
    return saved && saved in CHAPTER_BY_ID ? (saved as ChapterId) : null
  })
  const [chapterOpen, setChapterOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selected, setSelected] = useState<MarkerData | null>(null)
  const [routeStart, setRouteStart] = useState<MarkerData | null>(null)
  const [routeEnd, setRouteEnd] = useState<MarkerData | null>(null)
  const [playerPos, setPlayerPos] = useState<[number, number] | null>(() => {
    const saved = load<[number, number] | null>(PLAYER_POS_KEY, null)
    return Array.isArray(saved) && saved.length === 2 && Number.isFinite(saved[0]) && Number.isFinite(saved[1])
      ? saved
      : null
  })
  const [pickPlayerMode, setPickPlayerMode] = useState(false)
  const [routeModalOpen, setRouteModalOpen] = useState(false)
  const [plannedRoute, setPlannedRoute] = useState<MarkerData[]>([])
  const [activeStopIndex, setActiveStopIndex] = useState(0)
  const [addMode, setAddMode] = useState(false)
  const [pendingCustomCoords, setPendingCustomCoords] = useState<[number, number] | null>(null)
  const [devMode, setDevMode] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const deepLinkHandled = useRef(false)

  useEffect(() => localStorage.setItem(FOUND_KEY, JSON.stringify([...found])), [found])
  useEffect(() => localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom)), [custom])
  useEffect(() => {
    if (chapterId) localStorage.setItem(CHAPTER_STORAGE_KEY, JSON.stringify(chapterId))
    else localStorage.removeItem(CHAPTER_STORAGE_KEY)
  }, [chapterId])
  useEffect(() => {
    if (playerPos) localStorage.setItem(PLAYER_POS_KEY, JSON.stringify(playerPos))
    else localStorage.removeItem(PLAYER_POS_KEY)
  }, [playerPos])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const allMarkers = useMemo(() => [...MARKERS, ...custom], [custom])

  const counts = useMemo(() => {
    const r: Record<string, number> = {}
    allMarkers.forEach((m) => (r[m.category] = (r[m.category] ?? 0) + 1))
    return r
  }, [allMarkers])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allMarkers.filter((m) => {
      if (!enabled.has(m.category)) return false
      if (hideFound && found.has(m.id)) return false
      if (q) {
        const catName = CATEGORY_BY_ID[m.category]?.name ?? 'мои метки'
        const hay = `${m.title} ${m.originalTitle ?? ''} ${m.district ?? ''} ${m.county ?? ''} ${m.description} ${catName}`
        if (!hay.toLowerCase().includes(q)) return false
      }
      if (quick.size) {
        const ok = [...quick].some((k) =>
          k === 'video'
            ? m.hasVideo || m.category === 'video'
            : (CATEGORY_BY_ID[m.category]?.quick as string[] | undefined)?.includes(k),
        )
        if (!ok) return false
      }
      return true
    })
  }, [allMarkers, enabled, hideFound, found, query, quick])

  /** Плавно центрирует карту на точке со смещением вверх на мобильных (чтобы шторка не закрыла пин). */
  const focusMarkerOnMap = useCallback(
    (m: MarkerData, minZoom?: number) => {
      if (!map) return
      const targetZoom = minZoom !== undefined ? Math.max(map.getZoom(), minZoom) : map.getZoom()
      const pt = map.project(m.coords, targetZoom)
      if (window.innerWidth < 768) {
        pt.y += Math.round(window.innerHeight * 0.23)
      } else {
        pt.x -= 140
      }
      const adjusted = map.unproject(pt, targetZoom)
      map.setView(adjusted, targetZoom, { animate: true })
    },
    [map],
  )

  const selectAndFocus = useCallback(
    (m: MarkerData, minZoom?: number) => {
      setSelected(m)
      focusMarkerOnMap(m, minZoom)
      const zoom = map ? (minZoom !== undefined ? Math.max(map.getZoom(), minZoom) : map.getZoom()) : 3.5
      replaceMapUrl(m.id, { zoom, y: m.coords[0], x: m.coords[1] })
    },
    [focusMarkerOnMap, map],
  )

  const handleSelectFromMap = useCallback(
    (m: MarkerData) => {
      const idx = plannedRoute.findIndex((s) => s.id === m.id)
      if (idx >= 0) setActiveStopIndex(idx)
      selectAndFocus(m)
    },
    [plannedRoute, selectAndFocus],
  )

  /** Переход к соседней точке («Рядом» / «Ещё в категории» / «На карте» из глав): раскрывает маркер из кластера. */
  const handleSelectOther = useCallback(
    (m: MarkerData) => {
      setEnabled((s) => (s.has(m.category) ? s : new Set(s).add(m.category)))
      if (hideFound && found.has(m.id)) setHideFound(false)
      selectAndFocus(m, 5)
    },
    [hideFound, found, selectAndFocus],
  )

  // Автооткрытие метки по ?m=<id> (или ?marker=<id>) и позиции #zoom/y/x при загрузке страницы
  useEffect(() => {
    if (!map || deepLinkHandled.current) return
    deepLinkHandled.current = true
    const id = initialUrl.markerId
    if (!id) return
    const target = allMarkers.find((m) => m.id === id)
    if (!target) {
      setToast('Метка по ссылке не найдена')
      return
    }
    setEnabled((s) => (s.has(target.category) ? s : new Set(s).add(target.category)))
    setHideFound(false)
    setSelected(target)
    const targetZoom = initialUrl.view ? Math.max(initialUrl.view.zoom, 5) : 5
    setTimeout(() => {
      focusMarkerOnMap(target, targetZoom)
      replaceMapUrl(target.id, { zoom: targetZoom, y: target.coords[0], x: target.coords[1] })
    }, 140)
  }, [map, allMarkers, initialUrl, focusMarkerOnMap])

  // Синхронизируем URL при закрытии карточки (убираем ?m=, сохраняя #zoom/y/x)
  const syncUrlOnDeselect = useCallback(() => {
    if (!map) return
    const c = map.getCenter()
    replaceMapUrl(null, { zoom: map.getZoom(), y: c.lat, x: c.lng })
  }, [map])

  // Навигация < / > по текущей категории
  const categoryPeers = useMemo(() => {
    if (!selected) return []
    const inVis = visible.filter((m) => m.category === selected.category)
    if (inVis.some((m) => m.id === selected.id)) return inVis
    const inAll = allMarkers.filter((m) => m.category === selected.category)
    return inAll.length ? inAll : [selected]
  }, [selected, visible, allMarkers])

  const categoryIdx = useMemo(() => {
    if (!selected) return 0
    const i = categoryPeers.findIndex((m) => m.id === selected.id)
    return i >= 0 ? i : 0
  }, [selected, categoryPeers])

  // 6 ближайших маркеров («Рядом»)
  const nearbyMarkers = useMemo<NearbyItem[]>(() => {
    if (!selected) return []
    const [sy, sx] = selected.coords
    const top: NearbyItem[] = []
    for (const m of allMarkers) {
      if (m.id === selected.id) continue
      const dist = Math.hypot(m.coords[0] - sy, m.coords[1] - sx) * METERS_PER_PX
      if (top.length < 6) {
        top.push({ marker: m, distance: dist })
        top.sort((a, b) => a.distance - b.distance)
      } else if (dist < top[5].distance) {
        top[5] = { marker: m, distance: dist }
        top.sort((a, b) => a.distance - b.distance)
      }
    }
    return top
  }, [selected, allMarkers])

  // Все остальные точки текущей категории («Ещё в категории»), отсортированные по близости
  const moreInCategory = useMemo<NearbyItem[]>(() => {
    if (!selected) return []
    const [sy, sx] = selected.coords
    const list: NearbyItem[] = []
    for (const m of allMarkers) {
      if (m.id === selected.id || m.category !== selected.category) continue
      list.push({
        marker: m,
        distance: Math.hypot(m.coords[0] - sy, m.coords[1] - sx) * METERS_PER_PX,
      })
    }
    list.sort((a, b) => a.distance - b.distance)
    return list
  }, [selected, allMarkers])

  const stepInCategory = useCallback(
    (delta: -1 | 1) => {
      if (categoryPeers.length <= 1) return
      const nextIdx = (categoryIdx + delta + categoryPeers.length) % categoryPeers.length
      const next = categoryPeers[nextIdx]
      if (next) selectAndFocus(next, 2.5)
    },
    [categoryPeers, categoryIdx, selectAndFocus],
  )

  const handlePrevInCategory = useCallback(() => stepInCategory(-1), [stepInCategory])
  const handleNextInCategory = useCallback(() => stepInCategory(1), [stepInCategory])

  const foundBuiltIn = useMemo(() => MARKERS.filter((m) => found.has(m.id)).length, [found])
  const disabledCount = ALL_IDS.length - enabled.size
  const activeFilters = disabledCount + quick.size + (hideFound ? 1 : 0)

  const openFilters = useCallback(() => setFiltersOpen(true), [])
  const closeFilters = useCallback(() => setFiltersOpen(false), [])
  const openChapter = useCallback(() => setChapterOpen(true), [])
  const closeChapter = useCallback(() => setChapterOpen(false), [])
  const handleSelectChapter = useCallback((id: ChapterId) => setChapterId(id), [])
  const handleResetChapter = useCallback(() => setChapterId(null), [])
  const handleJumpToChapterMarker = useCallback(
    (markerId: string) => {
      const target = allMarkers.find((m) => m.id === markerId)
      setChapterOpen(false)
      if (!target) {
        setToast('Точка не найдена на карте')
        return
      }
      handleSelectOther(target)
    },
    [allMarkers, handleSelectOther],
  )
  const closeSelected = useCallback(() => {
    setSelected(null)
    syncUrlOnDeselect()
  }, [syncUrlOnDeselect])

  const toggleCategory = useCallback((id: string) => {
    setEnabled((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }, [])

  const toggleMany = useCallback((ids: string[], on: boolean) => {
    setEnabled((s) => {
      const n = new Set(s)
      ids.forEach((i) => (on ? n.add(i) : n.delete(i)))
      return n
    })
  }, [])

  const toggleQuick = useCallback((k: QuickKey) => {
    setQuick((s) => {
      const n = new Set(s)
      n.has(k) ? n.delete(k) : n.add(k)
      return n
    })
  }, [])

  const openRouteModal = useCallback(() => setRouteModalOpen(true), [])
  const closeRouteModal = useCallback(() => setRouteModalOpen(false), [])

  const activatePlannedRoute = useCallback(
    (stops: MarkerData[], startCoords: [number, number] | null) => {
      if (stops.length === 0) {
        setToast('Нет ненайденных точек для построения маршрута')
        return
      }
      setRouteStart(null)
      setRouteEnd(null)
      setPlannedRoute(stops)
      setActiveStopIndex(0)
      const first = stops[0]
      setSelected(first)
      const total = formatMeters(routeLengthMeters(startCoords, stops))
      setToast(`Маршрут: ${stops.length} точек · ${total}`)

      if (map) {
        const pts: [number, number][] = [
          ...(startCoords ? [startCoords] : []),
          ...stops.map((s) => s.coords),
        ]
        if (pts.length >= 2) {
          map.fitBounds(L.latLngBounds(pts).pad(0.22), { animate: true, maxZoom: 3.5 })
        } else {
          focusMarkerOnMap(first, 2.5)
        }
        replaceMapUrl(first.id, { zoom: Math.max(map.getZoom(), 2), y: first.coords[0], x: first.coords[1] })
      }
    },
    [map, focusMarkerOnMap],
  )

  const handlePickPlayerPos = useCallback(() => {
    setRouteModalOpen(false)
    setPickPlayerMode(true)
    setAddMode(false)
    setDevMode(false)
    setSelected(null)
    syncUrlOnDeselect()
    setToast('Нажмите на карту, где находится персонаж')
  }, [syncUrlOnDeselect])

  const handleClearPlayerPos = useCallback(() => {
    setPlayerPos(null)
    setPickPlayerMode(false)
    setToast('Пин позиции персонажа убран')
  }, [])

  const handleBuildNearbyLoot = useCallback(() => {
    setRouteModalOpen(false)
    const origin: [number, number] =
      playerPos ?? (map ? [map.getCenter().lat, map.getCenter().lng] : [0, -1000])
    const stops = buildNearbyLootRoute(origin, allMarkers, found, 12)
    activatePlannedRoute(stops, playerPos ?? origin)
  }, [playerPos, map, allMarkers, found, activatePlannedRoute])

  const handleBuildViewportRoute = useCallback(() => {
    setRouteModalOpen(false)
    if (!map) return
    const bounds = map.getBounds()
    const center: [number, number] = [map.getCenter().lat, map.getCenter().lng]
    const origin: [number, number] = playerPos && bounds.contains(playerPos) ? playerPos : center
    const stops = buildViewportRoute(origin, visible, bounds, found, 30)
    activatePlannedRoute(stops, playerPos && bounds.contains(playerPos) ? playerPos : null)
  }, [map, playerPos, visible, found, activatePlannedRoute])

  const handleSelectRouteStop = useCallback(
    (index: number) => {
      const target = plannedRoute[index]
      if (!target) return
      setActiveStopIndex(index)
      selectAndFocus(target, 2.5)
    },
    [plannedRoute, selectAndFocus],
  )

  const handleNextRouteStop = useCallback(() => {
    if (plannedRoute.length === 0) return
    const len = plannedRoute.length
    let nextIdx = -1
    for (let step = 1; step <= len; step++) {
      const idx = (activeStopIndex + step) % len
      if (!found.has(plannedRoute[idx].id)) {
        nextIdx = idx
        break
      }
    }
    if (nextIdx === -1) {
      nextIdx = (activeStopIndex + 1) % len
    }
    setActiveStopIndex(nextIdx)
    selectAndFocus(plannedRoute[nextIdx], 2.5)
  }, [plannedRoute, activeStopIndex, found, selectAndFocus])

  const clearPlannedRoute = useCallback(() => {
    setPlannedRoute([])
    setActiveStopIndex(0)
  }, [])

  const toggleFound = useCallback(
    (id: string) => {
      const willBeFound = !found.has(id)
      setFound((s) => {
        const n = new Set(s)
        n.has(id) ? n.delete(id) : n.add(id)
        return n
      })

      // Автопереход к следующей точке активного маршрута, когда текущая отмечена как «Нашёл»
      if (willBeFound && plannedRoute.length > 0 && plannedRoute[activeStopIndex]?.id === id) {
        const len = plannedRoute.length
        let nextIdx = -1
        for (let step = 1; step < len; step++) {
          const idx = (activeStopIndex + step) % len
          const cand = plannedRoute[idx]
          if (cand.id !== id && !found.has(cand.id)) {
            nextIdx = idx
            break
          }
        }
        if (nextIdx !== -1) {
          const nextStop = plannedRoute[nextIdx]
          setTimeout(() => {
            setActiveStopIndex(nextIdx)
            selectAndFocus(nextStop, 2.5)
          }, 220)
        } else {
          setTimeout(() => {
            setPlannedRoute([])
            setActiveStopIndex(0)
            setToast('Маршрут пройден! Все точки найдены ✓')
          }, 260)
        }
      }
    },
    [found, plannedRoute, activeStopIndex, selectAndFocus],
  )

  const showAll = useCallback(() => {
    setEnabled(new Set(ALL_IDS))
    setHideFound(false)
    setQuick(new Set())
  }, [])

  const hideAll = useCallback(() => setEnabled(new Set()), [])
  const toggleHideFound = useCallback(() => setHideFound((v) => !v), [])
  const clearCustom = useCallback(() => {
    if (window.confirm('Удалить все свои метки?')) setCustom([])
  }, [])

  const handleCopyCoords = useCallback((text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => setToast(`Координаты скопированы: ${text}`))
        .catch(() => setToast(`Координаты: ${text}`))
    } else {
      setToast(`Координаты: ${text}`)
    }
  }, [])

  const handleShare = useCallback(
    (m: MarkerData) => {
      const zoom = map ? Math.max(map.getZoom(), 3.5) : 3.5
      const rel = buildMapUrl(m.id, { zoom, y: m.coords[0], x: m.coords[1] })
      const url = `${window.location.origin}${rel}`
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(url)
          .then(() => setToast('Ссылка скопирована'))
          .catch(() => setToast(url))
      } else {
        window.prompt('Скопируйте ссылку:', url)
      }
    },
    [map],
  )

  const handleSetRouteStart = useCallback(
    (m: MarkerData) => {
      setPlannedRoute([])
      setRouteStart(m)
      if (routeEnd && routeEnd.id === m.id) {
        setRouteEnd(null)
        setToast('Точка A выбрана. Выберите точку назначения «Маршрут сюда»')
        return
      }
      if (routeEnd) {
        setToast(`Маршрут построен: ${formatDistance(m.coords, routeEnd.coords)}`)
        map?.fitBounds(L.latLngBounds([m.coords, routeEnd.coords]).pad(0.35), { animate: true })
      } else {
        setToast('Точка A выбрана. Выберите цель и нажмите «Маршрут сюда»')
      }
    },
    [routeEnd, map],
  )

  const handleSetRouteEnd = useCallback(
    (m: MarkerData) => {
      setPlannedRoute([])
      setRouteEnd(m)
      if (routeStart && routeStart.id === m.id) {
        setRouteStart(null)
        setToast('Точка B выбрана. Выберите старт кнопкой «Отсюда»')
        return
      }
      if (routeStart) {
        setToast(`Маршрут построен: ${formatDistance(routeStart.coords, m.coords)}`)
        map?.fitBounds(L.latLngBounds([routeStart.coords, m.coords]).pad(0.35), { animate: true })
      } else {
        setToast('Точка B выбрана. Выберите старт и нажмите «Отсюда»')
      }
    },
    [routeStart, map],
  )

  const clearRoute = useCallback(() => {
    setRouteStart(null)
    setRouteEnd(null)
  }, [])

  const handleMapClick = useCallback(
    (coords: [number, number]) => {
      const [y, x] = [Math.round(coords[0]), Math.round(coords[1])]
      if (pickPlayerMode) {
        const pos: [number, number] = [y, x]
        setPlayerPos(pos)
        setPickPlayerMode(false)
        if (plannedRoute.length > 0) {
          const remaining = plannedRoute.filter((m) => !found.has(m.id))
          const reordered = nearestNeighborOrder(pos, remaining.length > 0 ? remaining : plannedRoute)
          activatePlannedRoute(reordered, pos)
        } else {
          const stops = buildNearbyLootRoute(pos, allMarkers, found, 12)
          activatePlannedRoute(stops, pos)
        }
        return
      }
      if (devMode) {
        const text = `{ id: 'new', category: 'video', title: 'Название', description: '', coords: [${y}, ${x}] },`
        navigator.clipboard
          ?.writeText(text)
          .then(() => setToast(`Скопировано: [${y}, ${x}]`))
          .catch(() => setToast(`Координаты: [${y}, ${x}]`))
        return
      }
      if (addMode) {
        setAddMode(false)
        setPendingCustomCoords([y, x])
        return
      }
      setSelected(null)
      syncUrlOnDeselect()
    },
    [pickPlayerMode, plannedRoute, found, allMarkers, activatePlannedRoute, devMode, addMode, syncUrlOnDeselect],
  )

  const closeCustomModal = useCallback(() => setPendingCustomCoords(null), [])

  const handleSaveCustomMarker = useCallback(
    (draft: CustomMarkerDraft) => {
      if (!pendingCustomCoords) return
      const m: MarkerData = {
        id: `c${Date.now()}`,
        category: 'custom',
        title: draft.title,
        district: 'Leonida',
        description: draft.description,
        coords: pendingCustomCoords,
        custom: true,
        ...(draft.image ? { image: draft.image } : {}),
      }
      setCustom((c) => [...c, m])
      setEnabled((s) => (s.has('custom') ? s : new Set(s).add('custom')))
      setPendingCustomCoords(null)
      selectAndFocus(m)
      setToast('Метка добавлена в «Мои метки»')
    },
    [pendingCustomCoords, selectAndFocus],
  )

  const deleteCustom = useCallback(
    (id: string) => {
      setCustom((c) => c.filter((m) => m.id !== id))
      setRouteStart((prev) => (prev?.id === id ? null : prev))
      setRouteEnd((prev) => (prev?.id === id ? null : prev))
      setSelected(null)
      syncUrlOnDeselect()
    },
    [syncUrlOnDeselect],
  )

  const handleToggleSelectedFound = useCallback(() => {
    if (selected) toggleFound(selected.id)
  }, [selected, toggleFound])
  const handleShareSelected = useCallback(() => {
    if (selected) handleShare(selected)
  }, [selected, handleShare])
  const handleSelectedRouteStart = useCallback(() => {
    if (selected) handleSetRouteStart(selected)
  }, [selected, handleSetRouteStart])
  const handleSelectedRouteEnd = useCallback(() => {
    if (selected) handleSetRouteEnd(selected)
  }, [selected, handleSetRouteEnd])
  const handleDeleteSelected = useMemo(
    () => (selected?.custom ? () => deleteCustom(selected.id) : undefined),
    [selected, deleteCustom],
  )

  const routeDistance = routeStart && routeEnd ? formatDistance(routeStart.coords, routeEnd.coords) : null
  const hasTopRouteBanner = Boolean(plannedRoute.length > 0 || (routeStart && routeEnd && routeDistance))

  const modeBtn = (on: boolean) =>
    `h-11 px-3.5 rounded-xl text-sm font-medium border shadow-lg flex items-center gap-2 transition-colors ${
      on ? 'bg-accent border-accent text-white' : 'bg-[#1A1525]/95 border-white/10 text-white/90 hover:border-accent/60'
    }`

  return (
    <div
      className={`relative w-[100vw] h-[100dvh] bg-[var(--ocean-color,#3090B0)] overflow-hidden ${
        addMode || devMode || pickPlayerMode ? 'crosshair' : ''
      }`}
    >
      <MapView
        markers={visible}
        found={found}
        selected={selected}
        routeStart={routeStart}
        routeEnd={routeEnd}
        playerPos={playerPos}
        plannedRoute={plannedRoute}
        activeStopIndex={activeStopIndex}
        initialView={initialUrl.view}
        onSelect={handleSelectFromMap}
        onSelectRouteStop={handleSelectRouteStop}
        onMapClick={handleMapClick}
        onReady={setMap}
      />

      <TopBar
        query={query}
        onQuery={setQuery}
        activeFilters={activeFilters}
        onOpenFilters={openFilters}
        foundCount={foundBuiltIn}
        total={MARKERS.length}
        chapterLabel={chapterId ? CHAPTER_BY_ID[chapterId].shortLabel : null}
        onOpenChapter={openChapter}
        quick={quick}
        onToggleQuick={toggleQuick}
      />

      {/* Плавающая плашка прогресса планировщика маршрута */}
      {plannedRoute.length > 0 && (
        <div className="fixed z-[800] top-[7.5rem] left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#1A1525]/95 border border-accent/65 shadow-2xl shadow-black/70">
          <button
            onClick={() => handleSelectRouteStop(activeStopIndex)}
            className="flex items-center gap-1.5 text-left min-w-0"
            title="Перейти к текущей точке маршрута"
          >
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-accent text-[11px] font-black text-white shrink-0 tabular-nums">
              {activeStopIndex + 1}
            </span>
            <span className="text-xs sm:text-sm font-bold text-white whitespace-nowrap tabular-nums">
              Точка {activeStopIndex + 1} из {plannedRoute.length}
            </span>
          </button>
          <span className="w-px h-5 bg-white/15 shrink-0" />
          <button
            onClick={handleNextRouteStop}
            className="px-2.5 h-8 rounded-xl bg-accent hover:brightness-110 text-xs font-semibold text-white whitespace-nowrap transition-all"
          >
            Следующая
          </button>
          <button
            onClick={clearPlannedRoute}
            className="px-2.5 h-8 rounded-xl bg-card hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/85 hover:text-white whitespace-nowrap transition-colors"
          >
            Завершить маршрут
          </button>
        </div>
      )}

      {/* Плавающая панель активного маршрута A → B */}
      {plannedRoute.length === 0 && routeStart && routeEnd && routeDistance && (
        <div className="fixed z-[800] top-[7.5rem] left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#1A1525]/95 border border-accent/60 shadow-2xl shadow-black/70">
          <button
            onClick={() =>
              map?.fitBounds(L.latLngBounds([routeStart.coords, routeEnd.coords]).pad(0.35), { animate: true })
            }
            className="flex items-center gap-2 text-left min-w-0"
            title="Показать маршрут целиком"
          >
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-accent text-[11px] font-black text-accent shrink-0">
              A
            </span>
            <span className="text-accent font-bold">→</span>
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-[11px] font-black text-white shrink-0">
              B
            </span>
            <span className="text-sm font-bold text-white whitespace-nowrap tabular-nums">{routeDistance}</span>
          </button>
          <span className="w-px h-5 bg-white/15 shrink-0" />
          <button
            onClick={clearRoute}
            className="px-2.5 py-1 rounded-xl bg-card hover:bg-accent/25 border border-white/10 text-xs font-semibold text-white whitespace-nowrap transition-colors"
          >
            Сбросить маршрут
          </button>
        </div>
      )}

      {/* Левые нижние кнопки (на мобильных прячем при открытой шторке, на ПК сдвигаем правее карточки) */}
      <div
        className={`absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[500] flex-col gap-2 items-start transition-all ${
          selected ? 'hidden md:flex md:left-[424px]' : 'flex left-3'
        }`}
      >
        {/* Позиция игрока + кнопка планировщика «Маршрут» */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (pickPlayerMode) {
                setPickPlayerMode(false)
              } else {
                handlePickPlayerPos()
              }
            }}
            aria-label="Указать позицию персонажа"
            title="Я здесь: указать позицию персонажа на карте"
            className={`w-11 h-11 rounded-2xl border shadow-lg flex items-center justify-center transition-colors ${
              pickPlayerMode
                ? 'bg-accent border-accent text-white'
                : playerPos
                  ? 'bg-[#1A1525]/95 border-accent text-accent hover:bg-accent/20'
                  : 'bg-[#1A1525]/95 border-white/10 text-white/90 hover:border-accent/60'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </button>

          <button
            onClick={openRouteModal}
            aria-label="Планировщик маршрута"
            title="Маршрут"
            className={`relative h-11 px-3.5 rounded-2xl border shadow-lg flex items-center gap-2 text-sm font-semibold transition-colors ${
              plannedRoute.length > 0
                ? 'bg-accent border-accent text-white'
                : 'bg-[#1A1525]/95 border-white/10 text-white/95 hover:border-accent/60'
            }`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="6" cy="19" r="3" />
              <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
              <circle cx="18" cy="5" r="3" />
            </svg>
            <span>Маршрут</span>
            {plannedRoute.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#1A1525] text-[11px] font-extrabold text-accent tabular-nums">
                {plannedRoute.length}
              </span>
            )}
          </button>
        </div>

        <button
          className={modeBtn(addMode)}
          onClick={() => {
            setAddMode((v) => !v)
            setDevMode(false)
            setPickPlayerMode(false)
            setSelected(null)
            syncUrlOnDeselect()
            if (!addMode) setToast('Нажмите на карту, чтобы поставить метку')
          }}
        >
          <span className="text-lg leading-none">＋</span> {addMode ? 'Нажмите на карту…' : 'Добавить свою метку'}
        </button>
        <button
          className={modeBtn(devMode)}
          onClick={() => {
            setDevMode((v) => !v)
            setAddMode(false)
            setPickPlayerMode(false)
            setSelected(null)
            syncUrlOnDeselect()
            if (!devMode) setToast('Режим разработчика: клик копирует координаты')
          }}
        >
          <span className="font-mono text-xs">{'</>'}</span> Режим разработчика (координаты)
        </button>
      </div>

      <MapControls map={map} />

      <a
        href="https://map.gtadb.org"
        target="_blank"
        rel="noreferrer"
        className="hidden sm:inline-flex fixed z-[450] right-16 bottom-[max(0.75rem,env(safe-area-inset-bottom))] px-2 py-1 rounded-lg bg-[#1A1525]/85 border border-white/10 text-[10px] text-white/60 hover:text-white transition-colors"
      >
        Карта: gtadb.org · CC BY 4.0
      </a>

      {selected && (
        <MarkerCard
          marker={selected}
          found={found.has(selected.id)}
          categoryIndex={categoryIdx + 1}
          categoryTotal={categoryPeers.length}
          nearbyMarkers={nearbyMarkers}
          moreInCategory={moreInCategory}
          isRouteStart={routeStart?.id === selected.id}
          isRouteEnd={routeEnd?.id === selected.id}
          onPrevInCategory={handlePrevInCategory}
          onNextInCategory={handleNextInCategory}
          onSelectOther={handleSelectOther}
          onCopyCoords={handleCopyCoords}
          onToggleFound={handleToggleSelectedFound}
          onShare={handleShareSelected}
          onSetRouteStart={handleSelectedRouteStart}
          onSetRouteEnd={handleSelectedRouteEnd}
          onClose={closeSelected}
          onDelete={handleDeleteSelected}
        />
      )}

      <CustomMarkerModal
        coords={pendingCustomCoords}
        onSave={handleSaveCustomMarker}
        onClose={closeCustomModal}
      />

      <RouteModal
        open={routeModalOpen}
        playerPos={playerPos}
        activeRouteCount={plannedRoute.length}
        onPickPlayerPos={handlePickPlayerPos}
        onClearPlayerPos={handleClearPlayerPos}
        onBuildNearbyLoot={handleBuildNearbyLoot}
        onBuildViewportRoute={handleBuildViewportRoute}
        onClearRoute={clearPlannedRoute}
        onClose={closeRouteModal}
      />

      <ChapterModal
        open={chapterOpen}
        chapterId={chapterId}
        onSelectChapter={handleSelectChapter}
        onResetChapter={handleResetChapter}
        onJumpToMarker={handleJumpToChapterMarker}
        onClose={closeChapter}
      />

      <FilterPanel
        open={filtersOpen}
        onClose={closeFilters}
        enabled={enabled}
        counts={counts}
        onToggleCategory={toggleCategory}
        onToggleMany={toggleMany}
        onShowAll={showAll}
        onHideAll={hideAll}
        hideFound={hideFound}
        onToggleHideFound={toggleHideFound}
        customCount={custom.length}
        onClearCustom={clearCustom}
      />

      {toast && (
        <div
          className={`fixed z-[1100] left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#1A1525]/95 border border-accent/60 text-sm shadow-xl whitespace-nowrap max-w-[calc(100vw-2rem)] truncate ${
            hasTopRouteBanner ? 'top-[10.75rem]' : 'top-28'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  )
}

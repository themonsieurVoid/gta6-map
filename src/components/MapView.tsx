import { memo, useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  createLeonidaTileLayer,
  detectAndApplyOceanColor,
  LEONIDA_CRS,
  MAP_BOUNDS,
  MAX_ZOOM,
  MIN_ZOOM,
} from '../config/mapConfig'
import { CATEGORY_BY_ID, CUSTOM_CATEGORY } from '../data/categories'
import { replaceMapUrl, type MapViewState } from '../utils/urlSync'
import { createBadgeIcon, type BadgeMode } from './markerBadge'
import type { MarkerData } from '../types'

interface Props {
  markers: MarkerData[]
  found: Set<string>
  selected: MarkerData | null
  routeStart: MarkerData | null
  routeEnd: MarkerData | null
  playerPos: [number, number] | null
  plannedRoute: MarkerData[]
  activeStopIndex: number
  initialView?: MapViewState | null
  /** Отключает zoom-LOD, когда пользователь ищет конкретное место или оставил пару категорий. */
  bypassLod: boolean
  onSelect: (m: MarkerData) => void
  onSelectRouteStop?: (index: number) => void
  onMapClick: (coords: [number, number]) => void
  onReady: (map: L.Map) => void
}

/** Ключевые категории, видимые всегда (даже на общем плане). */
const OVERVIEW_CATS = new Set([
  'video', 'easter', 'safehouse', 'custom',
  'banks', 'ammu', 'stations', 'races',
  'jewelry', 'crime', 'contacts', 'golf', 'fishing',
])

/** Плотные второстепенные категории, появляющиеся при приближении. */
const DENSE_CATS = new Set([
  'atm', 'atm_tow', 'safes', 'chargers', 'food', 'street_food', 'shops_rob',
  'rare_cars', 'weapons', 'aerial', 'games', 'cards', 'doubloons', 'flamingos',
  'meteorites', 'scoop', 'encounters',
])

const MEDIUM_ZOOM_LOD = 1.5
const CLOSE_ZOOM_LOD = 2.75
/** Порог зума: ниже — компактные 14px кружки без SVG, начиная с 1.5 — полные 26px бейджи с SVG-иконками. */
const FULL_BADGE_MIN_ZOOM = 1.5

function passesLod(category: string, zoom: number, bypassLod: boolean): boolean {
  if (bypassLod || OVERVIEW_CATS.has(category)) return true
  if (DENSE_CATS.has(category)) return zoom >= CLOSE_ZOOM_LOD
  return zoom >= MEDIUM_ZOOM_LOD
}

function getCatColor(category: string): string {
  const cat = category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[category]
  return cat?.color ?? '#EB1E8A'
}

function makeRouteBadgeIcon(label: 'A' | 'B') {
  const cls = label === 'A' ? 'route-badge route-badge-a' : 'route-badge route-badge-b'
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [26, 26],
    iconAnchor: [13, 34],
    html: `<div class="${cls}">${label}</div>`,
  })
}

function makeStepBadgeIcon(step: number, isActive: boolean, isDone: boolean) {
  const cls = [
    'step-badge',
    isActive ? 'step-badge-active' : '',
    isDone && !isActive ? 'step-badge-done' : '',
  ]
    .filter(Boolean)
    .join(' ')
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [22, 22],
    iconAnchor: [11, 32],
    html: `<div class="${cls}">${isDone && !isActive ? '✓' : step}</div>`,
  })
}

function makePlayerPinIcon() {
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: '<div class="player-pin" title="Ваша позиция"></div>',
  })
}

interface LayerEntry {
  marker: MarkerData
  layer: L.Marker
  mode: BadgeMode
  isFound: boolean
}

const MapView = memo(function MapView({
  markers,
  found,
  selected,
  routeStart,
  routeEnd,
  playerPos,
  plannedRoute,
  activeStopIndex,
  initialView,
  bypassLod,
  onSelect,
  onSelectRouteStop,
  onMapClick,
  onReady,
}: Props) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const groupRef = useRef<L.LayerGroup | null>(null)
  const routeRef = useRef<L.LayerGroup | null>(null)
  const canvasRef = useRef<L.Canvas | null>(null)
  const entriesRef = useRef<Map<string, LayerEntry>>(new Map())

  const markersRef = useRef(markers)
  const foundRef = useRef(found)
  const selectedRef = useRef(selected)
  const routeStartRef = useRef(routeStart)
  const routeEndRef = useRef(routeEnd)
  const plannedRouteRef = useRef(plannedRoute)
  const bypassLodRef = useRef(bypassLod)
  const clickRef = useRef(onMapClick)
  const selectRef = useRef(onSelect)
  const selectStopRef = useRef(onSelectRouteStop)

  markersRef.current = markers
  foundRef.current = found
  selectedRef.current = selected
  routeStartRef.current = routeStart
  routeEndRef.current = routeEnd
  plannedRouteRef.current = plannedRoute
  bypassLodRef.current = bypassLod
  clickRef.current = onMapClick
  selectRef.current = onSelect
  selectStopRef.current = onSelectRouteStop

  /**
   * Императивный viewport culling + zoom LOD + адаптивный размер бейджей (14px -> 26px -> 32px).
   * Не вызывает setState в React.
   */
  const syncViewportRef = useRef<() => void>(() => {})
  syncViewportRef.current = () => {
    const map = mapRef.current
    const group = groupRef.current
    if (!map || !group) return

    const padded = map.getBounds().pad(0.25)
    const minY = padded.getSouth()
    const maxY = padded.getNorth()
    const minX = padded.getWest()
    const maxX = padded.getEast()
    const zoom = map.getZoom()
    const baseMode: BadgeMode = zoom >= FULL_BADGE_MIN_ZOOM ? 'full' : 'mini'

    const curFound = foundRef.current
    const curSelectedId = selectedRef.current?.id ?? null
    const routeStartId = routeStartRef.current?.id ?? null
    const routeEndId = routeEndRef.current?.id ?? null
    const plannedIds = new Set(plannedRouteRef.current.map((m) => m.id))
    const bypass = bypassLodRef.current
    const entries = entriesRef.current

    const wanted = new Map<string, MarkerData>()
    for (const m of markersRef.current) {
      const pinned =
        m.id === curSelectedId ||
        m.id === routeStartId ||
        m.id === routeEndId ||
        plannedIds.has(m.id)
      if (!pinned) {
        const [y, x] = m.coords
        if (y < minY || y > maxY || x < minX || x > maxX) continue
        if (!passesLod(m.category, zoom, bypass)) continue
      }
      wanted.set(m.id, m)
    }
    // Гарантируем, что все точки активного маршрута всегда видны даже при скрытой категории
    for (const m of plannedRouteRef.current) {
      wanted.set(m.id, m)
    }

    // Удаляем вышедшие за экран / скрытые LOD маркеры
    for (const [id, entry] of entries) {
      if (!wanted.has(id)) {
        group.removeLayer(entry.layer)
        entries.delete(id)
      }
    }

    // Добавляем вошедшие маркеры и точечно обновляем иконки при смене зума / выбора / «Нашёл»
    for (const [id, m] of wanted) {
      const isFound = curFound.has(id)
      const isSelected = id === curSelectedId
      const nextMode: BadgeMode = isSelected ? 'selected' : baseMode
      const color = getCatColor(m.category)

      const existing = entries.get(id)
      if (existing) {
        if (existing.mode !== nextMode || existing.isFound !== isFound) {
          existing.layer.setIcon(createBadgeIcon(m.category, color, nextMode, isFound))
          existing.layer.setZIndexOffset(isSelected ? 650 : 0)
          existing.mode = nextMode
          existing.isFound = isFound
        }
        continue
      }

      const layer = L.marker(m.coords, {
        icon: createBadgeIcon(m.category, color, nextMode, isFound),
        riseOnHover: true,
        zIndexOffset: isSelected ? 650 : 0,
      })
      layer.on('click', (e) => {
        L.DomEvent.stopPropagation(e)
        selectRef.current(m)
      })
      group.addLayer(layer)
      entries.set(id, { marker: m, layer, mode: nextMode, isFound })
    }
  }

  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const renderer = L.canvas({ padding: 0.5 })
    const map = L.map(elRef.current, {
      crs: LEONIDA_CRS,
      preferCanvas: true,
      renderer,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      zoomControl: false,
      attributionControl: false,
      maxBounds: L.latLngBounds(MAP_BOUNDS).pad(0.15),
      maxBoundsViscosity: 0.85,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 120,
    })

    createLeonidaTileLayer().addTo(map)
    if (initialView) {
      map.setView([initialView.y, initialView.x], initialView.zoom, { animate: false })
    } else {
      map.fitBounds(MAP_BOUNDS)
    }
    detectAndApplyOceanColor()

    mapRef.current = map
    canvasRef.current = renderer
    groupRef.current = L.layerGroup().addTo(map)
    routeRef.current = L.layerGroup().addTo(map)

    const onViewChanged = () => {
      syncViewportRef.current()
      const c = map.getCenter()
      replaceMapUrl(selectedRef.current?.id ?? null, { zoom: map.getZoom(), y: c.lat, x: c.lng })
    }
    map.on('moveend', onViewChanged)
    map.on('zoomend', onViewChanged)
    map.on('click', (e: L.LeafletMouseEvent) => clickRef.current([e.latlng.lat, e.latlng.lng]))

    syncViewportRef.current()
    onReady(map)
    return () => {
      map.off('moveend', onViewChanged)
      map.off('zoomend', onViewChanged)
      map.remove()
      mapRef.current = null
      groupRef.current = null
      routeRef.current = null
      canvasRef.current = null
      entriesRef.current.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Синхронизируем слои при смене фильтров, LOD, выбранной точки, найденных меток или маршрута
  useEffect(() => {
    syncViewportRef.current()
  }, [markers, found, bypassLod, selected, routeStart, routeEnd, plannedRoute])

  // Отрисовка маршрута A → B, многоточечного маршрута (1, 2, 3...) и пина позиции персонажа
  useEffect(() => {
    const routeLayer = routeRef.current
    const canvas = canvasRef.current
    if (!routeLayer) return
    routeLayer.clearLayers()

    // 1. Многоточечный маршрут планировщика
    if (plannedRoute.length > 0) {
      const pts: [number, number][] = [
        ...(playerPos ? [playerPos] : []),
        ...plannedRoute.map((m) => m.coords),
      ]
      if (pts.length >= 2) {
        L.polyline(pts, {
          color: '#EB1E8A',
          weight: 10,
          opacity: 0.25,
          renderer: canvas ?? undefined,
          interactive: false,
        }).addTo(routeLayer)

        L.polyline(pts, {
          color: '#EB1E8A',
          weight: 4,
          dashArray: '10 10',
          lineCap: 'round',
          opacity: 0.98,
          renderer: canvas ?? undefined,
          interactive: false,
        }).addTo(routeLayer)
      }

      plannedRoute.forEach((m, idx) => {
        const isActive = idx === activeStopIndex
        const isDone = found.has(m.id)
        const badge = L.marker(m.coords, {
          icon: makeStepBadgeIcon(idx + 1, isActive, isDone),
          zIndexOffset: isActive ? 760 : 720,
        })
        badge.on('click', (e) => {
          L.DomEvent.stopPropagation(e)
          selectStopRef.current?.(idx)
        })
        badge.addTo(routeLayer)
      })
    }

    // 2. Прямой маршрут A → B из карточки места
    if (routeStart && routeEnd) {
      L.polyline([routeStart.coords, routeEnd.coords], {
        color: '#EB1E8A',
        weight: 10,
        opacity: 0.25,
        renderer: canvas ?? undefined,
        interactive: false,
      }).addTo(routeLayer)

      L.polyline([routeStart.coords, routeEnd.coords], {
        color: '#EB1E8A',
        weight: 4,
        dashArray: '10 10',
        lineCap: 'round',
        opacity: 0.98,
        renderer: canvas ?? undefined,
        interactive: false,
      }).addTo(routeLayer)
    }

    if (routeStart) {
      L.marker(routeStart.coords, {
        icon: makeRouteBadgeIcon('A'),
        interactive: false,
        zIndexOffset: 700,
      }).addTo(routeLayer)
    }
    if (routeEnd) {
      L.marker(routeEnd.coords, {
        icon: makeRouteBadgeIcon('B'),
        interactive: false,
        zIndexOffset: 710,
      }).addTo(routeLayer)
    }

    // 3. Пин позиции персонажа («Я здесь»)
    if (playerPos) {
      L.marker(playerPos, {
        icon: makePlayerPinIcon(),
        interactive: false,
        zIndexOffset: 780,
      }).addTo(routeLayer)
    }
  }, [routeStart, routeEnd, playerPos, plannedRoute, activeStopIndex, found])

  return <div ref={elRef} className="fixed inset-0 w-[100vw] h-[100dvh] bg-[var(--ocean-color,#3090B0)]" />
})

export default MapView

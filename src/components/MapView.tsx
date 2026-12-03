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
import type { MarkerData } from '../types'

interface Props {
  markers: MarkerData[]
  found: Set<string>
  selected: MarkerData | null
  routeStart: MarkerData | null
  routeEnd: MarkerData | null
  initialView?: MapViewState | null
  /** Отключает zoom-LOD, когда пользователь ищет конкретное место или оставил пару категорий. */
  bypassLod: boolean
  onSelect: (m: MarkerData) => void
  onMapClick: (coords: [number, number]) => void
  onReady: (map: L.Map) => void
}

/** Крупные HTML пины-капли только для «Секретов с видео», «Убежищ» и своих меток; все остальные — L.circleMarker на Canvas. */
const DROP_CATS = new Set(['video', 'easter', 'custom', 'safehouse'])

/** Ключевые категории, видимые всегда (даже на общем плане). */
const OVERVIEW_CATS = new Set([
  'video', 'easter', 'safehouse', 'custom',
  'banks', 'ammu', 'stations', 'races',
  'jewelry', 'crime', 'contacts', 'golf', 'fishing',
])

/** Плотные второстепенные категории, появляющиеся при сильном приближении. */
const DENSE_CATS = new Set([
  'atm', 'atm_tow', 'safes', 'chargers', 'food', 'street_food', 'shops_rob',
  'rare_cars', 'weapons', 'aerial', 'games', 'cards', 'doubloons', 'flamingos',
  'meteorites', 'scoop', 'encounters',
])

const MEDIUM_ZOOM_LOD = 1.5
const CLOSE_ZOOM_LOD = 2.75
/** Порог зума, с которого «С видео», «Пасхалки», «Убежища» и «Мои метки» становятся крупными пинами-каплями. */
const DROP_PIN_MIN_ZOOM = 2

function passesLod(category: string, zoom: number, bypassLod: boolean): boolean {
  if (bypassLod || OVERVIEW_CATS.has(category)) return true
  if (DENSE_CATS.has(category)) return zoom >= CLOSE_ZOOM_LOD
  return zoom >= MEDIUM_ZOOM_LOD
}

function getCat(m: MarkerData) {
  return m.category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[m.category]
}

function makeDropIcon(m: MarkerData, isFound: boolean, selected: boolean) {
  const cat = getCat(m)
  const color = cat?.color ?? '#EB1E8A'
  const cls = `pin pin-drop ${isFound ? 'pin-found' : ''} ${selected ? 'pin-selected' : ''}`
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [38, 46],
    iconAnchor: [19, 44],
    html: `<div class="${cls}" style="--c:${color}"><span>${cat?.icon ?? '•'}</span></div>`,
  })
}

function makeSelectedRingIcon() {
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: '<div class="selected-ring"></div>',
  })
}

function makeRouteBadgeIcon(label: 'A' | 'B') {
  const cls = label === 'A' ? 'route-badge route-badge-a' : 'route-badge route-badge-b'
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [26, 26],
    iconAnchor: [13, 30],
    html: `<div class="${cls}">${label}</div>`,
  })
}

function circleRadiusFor(m: MarkerData, selected: boolean, zoom: number): number {
  if (selected) return 9
  // На общем плане «С видео» и «Убежища» рендерятся как компактные точки radius: 6
  if (DROP_CATS.has(m.category)) return 6
  return zoom >= 3.5 ? 6 : 4.5
}

function circleStyle(
  m: MarkerData,
  isFound: boolean,
  selected: boolean,
  zoom: number,
): L.CircleMarkerOptions {
  const color = getCat(m)?.color ?? '#EB1E8A'
  const isSpecial = DROP_CATS.has(m.category)
  return {
    radius: circleRadiusFor(m, selected, zoom),
    color: selected ? '#EB1E8A' : '#ffffff',
    weight: selected ? 3 : isSpecial ? 2 : zoom >= 3.5 ? 1.75 : 1.5,
    opacity: selected ? 1 : isFound ? 0.45 : 1,
    fillColor: color,
    fillOpacity: selected ? 1 : isFound ? 0.4 : 0.95,
  }
}

interface LayerEntry {
  marker: MarkerData
  layer: L.Marker | L.CircleMarker
  isDrop: boolean
  isFound: boolean
  isSelected: boolean
  radius: number
}

const MapView = memo(function MapView({
  markers,
  found,
  selected,
  routeStart,
  routeEnd,
  initialView,
  bypassLod,
  onSelect,
  onMapClick,
  onReady,
}: Props) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const groupRef = useRef<L.LayerGroup | null>(null)
  const overlayRef = useRef<L.LayerGroup | null>(null)
  const routeRef = useRef<L.LayerGroup | null>(null)
  const canvasRef = useRef<L.Canvas | null>(null)
  const entriesRef = useRef<Map<string, LayerEntry>>(new Map())

  const markersRef = useRef(markers)
  const foundRef = useRef(found)
  const selectedRef = useRef(selected)
  const routeStartRef = useRef(routeStart)
  const routeEndRef = useRef(routeEnd)
  const bypassLodRef = useRef(bypassLod)
  const clickRef = useRef(onMapClick)
  const selectRef = useRef(onSelect)

  markersRef.current = markers
  foundRef.current = found
  selectedRef.current = selected
  routeStartRef.current = routeStart
  routeEndRef.current = routeEnd
  bypassLodRef.current = bypassLod
  clickRef.current = onMapClick
  selectRef.current = onSelect

  /**
   * Императивный viewport culling + zoom LOD.
   * Не вызывает setState в React и обновляет только вошедшие/вышедшие маркеры.
   */
  const syncViewportRef = useRef<() => void>(() => {})
  syncViewportRef.current = () => {
    const map = mapRef.current
    const group = groupRef.current
    const canvas = canvasRef.current
    if (!map || !group || !canvas) return

    const padded = map.getBounds().pad(0.25)
    const minY = padded.getSouth()
    const maxY = padded.getNorth()
    const minX = padded.getWest()
    const maxX = padded.getEast()
    const zoom = map.getZoom()

    const curFound = foundRef.current
    const curSelectedId = selectedRef.current?.id ?? null
    const routeStartId = routeStartRef.current?.id ?? null
    const routeEndId = routeEndRef.current?.id ?? null
    const bypass = bypassLodRef.current
    const entries = entriesRef.current

    const wanted = new Map<string, MarkerData>()
    for (const m of markersRef.current) {
      const pinned = m.id === curSelectedId || m.id === routeStartId || m.id === routeEndId
      if (!pinned) {
        const [y, x] = m.coords
        if (y < minY || y > maxY || x < minX || x > maxX) continue
        if (!passesLod(m.category, zoom, bypass)) continue
      }
      wanted.set(m.id, m)
    }

    // Удаляем только вышедшие за экран / скрытые LOD слои
    for (const [id, entry] of entries) {
      if (!wanted.has(id)) {
        group.removeLayer(entry.layer)
        entries.delete(id)
      }
    }

    // Добавляем новые вошедшие в экран маркеры и обновляем форму/радиус при смене зума
    let selectedCircle: L.CircleMarker | null = null
    for (const [id, m] of wanted) {
      const shouldBeDrop = DROP_CATS.has(m.category) && zoom >= DROP_PIN_MIN_ZOOM
      const isFound = curFound.has(id)
      const isSelected = id === curSelectedId
      const targetRadius = circleRadiusFor(m, isSelected, zoom)

      const existing = entries.get(id)
      if (existing) {
        if (existing.isDrop !== shouldBeDrop) {
          // Переключаем между компактным кружком (общий план) и крупной каплей (приближение)
          group.removeLayer(existing.layer)
          entries.delete(id)
        } else {
          if (!existing.isDrop && !existing.isSelected && existing.radius !== targetRadius) {
            const cm = existing.layer as L.CircleMarker
            const style = circleStyle(m, existing.isFound, false, zoom)
            cm.setStyle(style)
            cm.setRadius(targetRadius)
            existing.radius = targetRadius
          }
          continue
        }
      }

      let layer: L.Marker | L.CircleMarker
      if (shouldBeDrop) {
        layer = L.marker(m.coords, {
          icon: makeDropIcon(m, isFound, isSelected),
          riseOnHover: true,
          zIndexOffset: isSelected ? 600 : 0,
        })
      } else {
        layer = L.circleMarker(m.coords, {
          ...circleStyle(m, isFound, isSelected, zoom),
          renderer: canvas,
          bubblingMouseEvents: false,
        })
        if (isSelected) selectedCircle = layer
      }
      layer.on('click', (e) => {
        L.DomEvent.stopPropagation(e)
        selectRef.current(m)
      })
      group.addLayer(layer)
      entries.set(id, { marker: m, layer, isDrop: shouldBeDrop, isFound, isSelected, radius: targetRadius })
    }
    selectedCircle?.bringToFront()

    // Синхронизируем кольцо выделения (нужно, когда выбранный маркер отображается как circleMarker)
    const overlay = overlayRef.current
    if (overlay) {
      overlay.clearLayers()
      const sel = selectedRef.current
      if (sel && !(DROP_CATS.has(sel.category) && zoom >= DROP_PIN_MIN_ZOOM)) {
        L.marker(sel.coords, {
          icon: makeSelectedRingIcon(),
          interactive: false,
          zIndexOffset: 500,
        }).addTo(overlay)
      }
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
    overlayRef.current = L.layerGroup().addTo(map)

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
      overlayRef.current = null
      routeRef.current = null
      canvasRef.current = null
      entriesRef.current.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Синхронизируем видимые слои при смене списка маркеров, LOD-режима или закреплённых точек
  useEffect(() => {
    syncViewportRef.current()
  }, [markers, bypassLod, selected, routeStart, routeEnd])

  // Точечное обновление стилей при клике / отметке «найдено»
  const selectedId = selected?.id ?? null
  useEffect(() => {
    const zoom = mapRef.current?.getZoom() ?? 1
    let selectedCircle: L.CircleMarker | null = null
    for (const entry of entriesRef.current.values()) {
      const nextFound = found.has(entry.marker.id)
      const nextSelected = entry.marker.id === selectedId
      if (nextFound === entry.isFound && nextSelected === entry.isSelected) continue
      entry.isFound = nextFound
      entry.isSelected = nextSelected
      if (entry.isDrop) {
        const mk = entry.layer as L.Marker
        mk.setIcon(makeDropIcon(entry.marker, nextFound, nextSelected))
        mk.setZIndexOffset(nextSelected ? 600 : 0)
      } else {
        const cm = entry.layer as L.CircleMarker
        const style = circleStyle(entry.marker, nextFound, nextSelected, zoom)
        cm.setStyle(style)
        if (style.radius !== undefined) {
          cm.setRadius(style.radius)
          entry.radius = style.radius
        }
        if (nextSelected) selectedCircle = cm
      }
    }
    selectedCircle?.bringToFront()
  }, [found, selectedId])

  // Отрисовка маршрута A → B
  useEffect(() => {
    const routeLayer = routeRef.current
    const canvas = canvasRef.current
    if (!routeLayer) return
    routeLayer.clearLayers()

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
  }, [routeStart, routeEnd])

  return <div ref={elRef} className="fixed inset-0 w-[100vw] h-[100dvh] bg-[var(--ocean-color,#3090B0)]" />
})

export default MapView

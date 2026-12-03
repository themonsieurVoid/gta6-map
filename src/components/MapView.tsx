import { memo, useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MarkerClusterGroup, type MarkerCluster } from 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import {
  createLeonidaTileLayer,
  detectAndApplyOceanColor,
  LEONIDA_CRS,
  MAP_BOUNDS,
  MAX_ZOOM,
  MIN_ZOOM,
} from '../config/mapConfig'
import { CATEGORY_BY_ID, CUSTOM_CATEGORY } from '../data/categories'
import { useLang } from '../i18n'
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
  onSelect: (m: MarkerData) => void
  onSelectRouteStop?: (index: number) => void
  onMapClick: (coords: [number, number]) => void
  onReady: (map: L.Map) => void
}

/** Порог зума: ниже — компактные 14px кружки без SVG, начиная с 1.5 — полные 26px бейджи с SVG-иконками. */
const FULL_BADGE_MIN_ZOOM = 1.5

function getCatColor(category: string): string {
  const cat = category === 'custom' ? CUSTOM_CATEGORY : CATEGORY_BY_ID[category]
  return cat?.color ?? '#EB1E8A'
}

function makeClusterIcon(cluster: MarkerCluster): L.DivIcon {
  const count = cluster.getChildCount()
  const [cls, size] =
    count >= 100
      ? ['gta-cluster gta-cluster-lg', 40]
      : count >= 10
        ? ['gta-cluster gta-cluster-md', 34]
        : ['gta-cluster gta-cluster-sm', 28]
  return L.divIcon({
    className: 'gta-cluster-wrap',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="${cls}">${count}</div>`,
  })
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

function makePlayerPinIcon(title: string) {
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<div class="player-pin" title="${title.replace(/"/g, '&quot;')}"></div>`,
  })
}

/** Смещает камеру с учётом мобильной шторки снизу / карточки слева на десктопе. */
function panWithCardOffset(map: L.Map, coords: [number, number], zoom: number) {
  const pt = map.project(coords, zoom)
  if (window.innerWidth < 768) {
    pt.y += Math.round(window.innerHeight * 0.23)
  } else {
    pt.x -= 140
  }
  const adjusted = map.unproject(pt, zoom)
  map.setView(adjusted, zoom, { animate: true })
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
  onSelect,
  onSelectRouteStop,
  onMapClick,
  onReady,
}: Props) {
  const { t } = useLang()
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const clusterRef = useRef<MarkerClusterGroup | null>(null)
  const routeRef = useRef<L.LayerGroup | null>(null)
  const canvasRef = useRef<L.Canvas | null>(null)
  const entriesRef = useRef<Map<string, LayerEntry>>(new Map())
  const lastBaseModeRef = useRef<BadgeMode>('mini')

  const foundRef = useRef(found)
  const selectedRef = useRef(selected)
  const clickRef = useRef(onMapClick)
  const selectRef = useRef(onSelect)
  const selectStopRef = useRef(onSelectRouteStop)

  foundRef.current = found
  selectedRef.current = selected
  clickRef.current = onMapClick
  selectRef.current = onSelect
  selectStopRef.current = onSelectRouteStop

  /** Переключает размер иконок (14px ↔ 26px) при пересечении порога зума. */
  const syncBadgeSizeForZoom = useRef<() => void>(() => {})
  syncBadgeSizeForZoom.current = () => {
    const map = mapRef.current
    if (!map) return
    const nextBaseMode: BadgeMode = map.getZoom() >= FULL_BADGE_MIN_ZOOM ? 'full' : 'mini'
    if (nextBaseMode === lastBaseModeRef.current) return
    lastBaseModeRef.current = nextBaseMode
    const curSelectedId = selectedRef.current?.id ?? null

    for (const [id, entry] of entriesRef.current) {
      if (id === curSelectedId) continue
      if (entry.mode === nextBaseMode) continue
      const color = getCatColor(entry.marker.category)
      entry.layer.setIcon(createBadgeIcon(entry.marker.category, color, nextBaseMode, entry.isFound))
      entry.mode = nextBaseMode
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

    const cluster = new MarkerClusterGroup({
      maxClusterRadius: 55,
      disableClusteringAtZoom: 5,
      chunkedLoading: true,
      chunkInterval: 100,
      chunkDelay: 20,
      removeOutsideVisibleBounds: true,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      animate: true,
      animateAddingMarkers: false,
      iconCreateFunction: makeClusterIcon,
    })
    map.addLayer(cluster as unknown as L.Layer)

    mapRef.current = map
    canvasRef.current = renderer
    clusterRef.current = cluster
    routeRef.current = L.layerGroup().addTo(map)
    lastBaseModeRef.current = map.getZoom() >= FULL_BADGE_MIN_ZOOM ? 'full' : 'mini'

    const onViewChanged = () => {
      syncBadgeSizeForZoom.current()
      const c = map.getCenter()
      replaceMapUrl(selectedRef.current?.id ?? null, { zoom: map.getZoom(), y: c.lat, x: c.lng })
    }
    map.on('moveend', onViewChanged)
    map.on('zoomend', onViewChanged)
    map.on('click', (e: L.LeafletMouseEvent) => clickRef.current([e.latlng.lat, e.latlng.lng]))

    onReady(map)
    return () => {
      map.off('moveend', onViewChanged)
      map.off('zoomend', onViewChanged)
      cluster.clearLayers()
      map.remove()
      mapRef.current = null
      clusterRef.current = null
      routeRef.current = null
      canvasRef.current = null
      entriesRef.current.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Загружаем отфильтрованные маркеры в MarkerClusterGroup единым батчем
  useEffect(() => {
    const map = mapRef.current
    const cluster = clusterRef.current
    if (!map || !cluster) return

    cluster.clearLayers()
    const entries = new Map<string, LayerEntry>()
    const baseMode: BadgeMode = map.getZoom() >= FULL_BADGE_MIN_ZOOM ? 'full' : 'mini'
    lastBaseModeRef.current = baseMode

    const curFound = foundRef.current
    const curSelectedId = selectedRef.current?.id ?? null
    const batch: L.Marker[] = []

    const addMarkerToBatch = (m: MarkerData) => {
      if (entries.has(m.id)) return
      const isFound = curFound.has(m.id)
      const isSelected = m.id === curSelectedId
      const mode: BadgeMode = isSelected ? 'selected' : baseMode
      const color = getCatColor(m.category)
      const layer = L.marker(m.coords, {
        icon: createBadgeIcon(m.category, color, mode, isFound),
        riseOnHover: true,
        zIndexOffset: isSelected ? 650 : 0,
      })
      layer.on('click', (e) => {
        L.DomEvent.stopPropagation(e)
        selectRef.current(m)
      })
      entries.set(m.id, { marker: m, layer, mode, isFound })
      batch.push(layer)
    }

    for (const m of markers) addMarkerToBatch(m)
    for (const m of plannedRoute) addMarkerToBatch(m)
    if (selectedRef.current) addMarkerToBatch(selectedRef.current)

    entriesRef.current = entries
    if (batch.length > 0) {
      cluster.addLayers(batch)
    }
  }, [markers, plannedRoute])

  // Точечное обновление иконок при изменении selected / found + раскрытие кластера через zoomToShowLayer
  const selectedId = selected?.id ?? null
  useEffect(() => {
    const map = mapRef.current
    const cluster = clusterRef.current
    if (!map || !cluster) return

    const baseMode: BadgeMode = map.getZoom() >= FULL_BADGE_MIN_ZOOM ? 'full' : 'mini'

    for (const [id, entry] of entriesRef.current) {
      const isFound = found.has(id)
      const isSelected = id === selectedId
      const nextMode: BadgeMode = isSelected ? 'selected' : baseMode
      if (entry.mode === nextMode && entry.isFound === isFound) continue
      const color = getCatColor(entry.marker.category)
      entry.layer.setIcon(createBadgeIcon(entry.marker.category, color, nextMode, isFound))
      entry.layer.setZIndexOffset(isSelected ? 650 : 0)
      entry.mode = nextMode
      entry.isFound = isFound
    }

    // Если выбранный маркер (из поиска, ?m=id, «На карте» из глав или «Рядом») скрыт в кластере — раскрываем его
    if (selected) {
      const entry = entriesRef.current.get(selected.id)
      if (entry) {
        const visibleParent = cluster.getVisibleParent(entry.layer)
        if (visibleParent !== entry.layer) {
          cluster.zoomToShowLayer(entry.layer, () => {
            const z = Math.max(map.getZoom(), 4)
            panWithCardOffset(map, selected.coords, z)
          })
        }
      }
    }
  }, [selected, selectedId, found])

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

    // 3. Player position pin
    if (playerPos) {
      L.marker(playerPos, {
        icon: makePlayerPinIcon(t.yourPosition),
        interactive: false,
        zIndexOffset: 780,
      }).addTo(routeLayer)
    }
  }, [routeStart, routeEnd, playerPos, plannedRoute, activeStopIndex, found, t.yourPosition])

  return <div ref={elRef} className="fixed inset-0 w-[100vw] h-[100dvh] bg-[var(--ocean-color,#3090B0)]" />
})

export default MapView

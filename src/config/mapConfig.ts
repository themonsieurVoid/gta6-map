import L from 'leaflet'

/**
 * Координатная система Леониды (1 единица = 1 игровой метр GTA VI):
 * совпадает 1-в-1 с тайлами gtadb.org (`tiles.py`: bounds [-16384..16384], z=0 → 1024px, z=5 → 1 px/m).
 * В Leaflet CRS.Simple: lat = y (север+), lng = x (восток+).
 */
export const LEONIDA_CRS = L.extend({}, L.CRS.Simple, {
  transformation: new L.Transformation(1 / 32, 512, -1 / 32, 512),
})

/** Границы суши и архипелага для fitBounds: [[minY, minX], [maxY, maxX]] в метрах */
export const MAP_BOUNDS: [[number, number], [number, number]] = [
  [-9200, -10600],
  [10200, 3600],
]

/** Внешний предел прокрутки карты (широкий океан, чтобы остров плавно центрировался на любых экранах) */
export const MAX_MAP_BOUNDS: [[number, number], [number, number]] = [
  [-20000, -24000],
  [20000, 16000],
]

export const MAP_CENTER: [number, number] = [500, -3500]
export const MIN_ZOOM = -0.5
export const MAX_ZOOM = 6.5
export const METERS_PER_PX = 1

/** Запасной HEX-цвет океана (если чтение пикселя заблокировано CORS) */
export const OCEAN_FALLBACK_COLOR = '#33839B'
/** Начальный HEX-цвет океана по краям тайлов gtadb.org (`day`: rgb(48, 144, 176)) */
export const OCEAN_COLOR = '#3090B0'

const CDN_TILE_BASE = 'https://cdn.jsdelivr.net/gh/rolux/gtadb.org@main/maps/tiles/6/day'
const RAW_TILE_BASE = 'https://raw.githubusercontent.com/rolux/gtadb.org/main/maps/tiles/6/day'
const SAMPLE_OCEAN_TILE_URL = `${CDN_TILE_BASE}/0/0,0,0.jpg`

/** Применяет цвет океана ко всей странице, контейнерам Leaflet и theme-color Safari. */
export function applyOceanColor(hex: string) {
  document.documentElement.style.setProperty('--ocean-color', hex)
  document.documentElement.style.backgroundColor = hex
  document.body.style.backgroundColor = hex
  document.querySelectorAll<HTMLElement>('.leaflet-container').forEach((el) => {
    el.style.setProperty('background-color', hex, 'important')
  })
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', hex)
}

let oceanProbeStarted = false

/**
 * Считывает точный RGB/HEX пикселя воды из угла (2, 2) фонового тайла через скрытый 1×1 canvas.
 * При блокировке CORS или ошибке сети применяет запасной #33839B.
 */
export function detectAndApplyOceanColor() {
  if (oceanProbeStarted) return
  oceanProbeStarted = true

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        applyOceanColor(OCEAN_FALLBACK_COLOR)
        return
      }
      ctx.drawImage(img, 2, 2, 1, 1, 0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      if (a > 0) {
        const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`
        applyOceanColor(hex)
      } else {
        applyOceanColor(OCEAN_FALLBACK_COLOR)
      }
    } catch {
      applyOceanColor(OCEAN_FALLBACK_COLOR)
    }
  }
  img.onerror = () => applyOceanColor(OCEAN_FALLBACK_COLOR)
  img.src = SAMPLE_OCEAN_TILE_URL
}

/** Валидные диапазоны тайлов [[minX, minY], [maxX, maxY]] для уровня z (из gtadb.org maps.js) */
const DAY_TILE_RANGES: Record<number, [[number, number], [number, number]]> = {
  0: [[0, 0], [2, 3]],
  1: [[1, 1], [5, 6]],
  2: [[2, 2], [10, 12]],
  3: [[4, 4], [20, 25]],
  4: [[8, 8], [41, 51]],
  5: [[17, 17], [83, 103]],
  6: [[34, 34], [167, 206]],
}

const EMPTY_TILE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function inTileRange(z: number, x: number, y: number): boolean {
  const r = DAY_TILE_RANGES[z]
  if (!r) return false
  return x >= r[0][0] && x <= r[1][0] && y >= r[0][1] && y <= r[1][1]
}

class LeonidaTileLayer extends L.TileLayer {
  getTileUrl(coords: L.Coords): string {
    const z = Math.min(6, Math.max(0, Math.round(coords.z)))
    if (!inTileRange(z, coords.x, coords.y)) return EMPTY_TILE
    return `${CDN_TILE_BASE}/${z}/${z},${coords.y},${coords.x}.jpg`
  }
}

/** Создаёт слой чистых тайлов Леониды (gtadb.org, CC BY 4.0) с fallback на GitHub Raw и без 404 на океане. */
export function createLeonidaTileLayer(): L.TileLayer {
  const layer = new LeonidaTileLayer('', {
    tileSize: 256,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    minNativeZoom: 0,
    maxNativeZoom: 6,
    noWrap: true,
    keepBuffer: 2,
    updateWhenZooming: false,
    crossOrigin: true,
    attribution: 'Карта: <a href="https://map.gtadb.org" target="_blank" rel="noreferrer">gtadb.org</a> (CC BY 4.0)',
  })

  layer.on('tileerror', (ev: L.TileErrorEvent) => {
    const img = ev.tile
    if (img.dataset.fallback) return
    const z = Math.min(6, Math.max(0, Math.round(ev.coords.z)))
    if (!inTileRange(z, ev.coords.x, ev.coords.y)) return
    img.dataset.fallback = '1'
    img.src = `${RAW_TILE_BASE}/${z}/${z},${ev.coords.y},${ev.coords.x}.jpg`
  })

  return layer
}

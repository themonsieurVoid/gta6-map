import { MAX_ZOOM, MIN_ZOOM } from '../config/mapConfig'

export interface MapViewState {
  zoom: number
  y: number
  x: number
}

export interface ParsedMapUrl {
  markerId: string | null
  view: MapViewState | null
}

function formatZoom(z: number): string {
  return Number(z.toFixed(2)).toString()
}

/** Парсит ?m=<id> (или устаревший ?marker=<id>) и хэш #<zoom>/<y>/<x> из адресной строки. */
export function parseMapUrl(): ParsedMapUrl {
  const params = new URLSearchParams(window.location.search)
  const markerId = params.get('m') || params.get('marker') || null

  let view: MapViewState | null = null
  const rawHash = window.location.hash.replace(/^#/, '')
  const match = rawHash.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/)
  if (match) {
    const z = Number(match[1])
    const y = Number(match[2])
    const x = Number(match[3])
    if (Number.isFinite(z) && Number.isFinite(y) && Number.isFinite(x)) {
      view = {
        zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z)),
        y,
        x,
      }
    }
  }

  return { markerId, view }
}

/** Собирает относительный URL вида ?m=<id>#<zoom>/<y>/<x>. */
export function buildMapUrl(markerId: string | null, view: MapViewState | null): string {
  const search = markerId ? `?m=${encodeURIComponent(markerId)}` : ''
  const hash = view
    ? `#${formatZoom(view.zoom)}/${Math.round(view.y)}/${Math.round(view.x)}`
    : window.location.hash
  return `${window.location.pathname}${search}${hash}`
}

/** Тихо обновляет URL через history.replaceState без перезагрузки и лишних записей в истории. */
export function replaceMapUrl(markerId: string | null, view: MapViewState | null): void {
  const next = buildMapUrl(markerId, view)
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (next !== current) {
    window.history.replaceState(null, '', next)
  }
}

import L from 'leaflet'
import { getMarkerSvg } from '../data/markerIcons'

export type BadgeMode = 'mini' | 'full' | 'selected'

const iconCache = new Map<string, L.DivIcon>()

/**
 * Единая фабрика L.divIcon для всех маркеров карты:
 * - mini (14px): тёмный центр #16202A + цветная рамка 2px без SVG (общий план)
 * - full (26px): тёмный центр #16202A + цветная рамка 2.5px + SVG 14px в цвет рамки
 * - selected (32px): увеличенный активный бейдж с контрастным кольцом выделения
 */
export function createBadgeIcon(
  categoryId: string,
  color: string,
  mode: BadgeMode,
  isFound: boolean,
): L.DivIcon {
  const foundKey = mode === 'selected' ? '0' : isFound ? '1' : '0'
  const cacheKey = `${categoryId}|${color}|${mode}|${foundKey}`
  const cached = iconCache.get(cacheKey)
  if (cached) return cached

  const size = mode === 'selected' ? 32 : mode === 'full' ? 26 : 14
  const half = size / 2
  const svg = mode === 'mini' ? '' : getMarkerSvg(categoryId, mode === 'selected' ? 16 : 14)
  const cls = [
    'map-badge',
    mode === 'selected' ? 'map-badge-selected' : mode === 'full' ? 'map-badge-full' : 'map-badge-mini',
    isFound && mode !== 'selected' ? 'map-badge-found' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const icon = L.divIcon({
    className: 'pin-wrap',
    iconSize: [size, size],
    iconAnchor: [half, half],
    html: `<div class="${cls}" style="--c:${color}">${svg}</div>`,
  })

  iconCache.set(cacheKey, icon)
  return icon
}

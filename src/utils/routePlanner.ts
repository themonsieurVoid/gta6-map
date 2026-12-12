import type L from 'leaflet'
import { METERS_PER_PX } from '../config/mapConfig'
import type { Lang, MarkerData } from '../types'

/** Категории для режима «Объехать ближайшие: деньги, коллекции, тачки» */
export const LOOT_ROUTE_CATS = new Set([
  // Деньги и ограбления
  'safes', 'keypad_doors', 'atm_tow', 'atm', 'banks', 'jewelry', 'pawn', 'convenience', 'shops_rob', 'crime',
  // Коллекции и секреты
  'video', 'easter', 'cards', 'doubloons', 'flamingos', 'meteorites', 'scoop', 'reading', 'art', 'misc',
  // Редкие автомобили
  'rare_cars',
])

function dist2(a: [number, number], b: [number, number]): number {
  const dy = a[0] - b[0]
  const dx = a[1] - b[1]
  return dy * dy + dx * dx
}

/**
 * Алгоритм ближайшего соседа (Nearest Neighbor) + быстрая локальная оптимизация 2-opt
 * (убирает самопересечения маршрута за < 1 мс для ≤ 30 точек).
 */
export function nearestNeighborOrder(
  start: [number, number],
  stops: MarkerData[],
): MarkerData[] {
  if (stops.length <= 1) return stops.slice()

  const remaining = stops.slice()
  const ordered: MarkerData[] = []
  let cur: [number, number] = start

  while (remaining.length > 0) {
    let bestIdx = 0
    let bestD2 = dist2(cur, remaining[0].coords)
    for (let i = 1; i < remaining.length; i++) {
      const d2 = dist2(cur, remaining[i].coords)
      if (d2 < bestD2) {
        bestD2 = d2
        bestIdx = i
      }
    }
    const next = remaining.splice(bestIdx, 1)[0]
    ordered.push(next)
    cur = next.coords
  }

  // Лёгкий 2-opt (открытый путь с фиксированным стартом `start`)
  const n = ordered.length
  if (n >= 3) {
    let improved = true
    let guard = 0
    while (improved && guard++ < 20) {
      improved = false
      for (let i = 0; i < n - 1; i++) {
        const prev = i === 0 ? start : ordered[i - 1].coords
        for (let j = i + 1; j < n; j++) {
          const curEdge =
            Math.hypot(prev[0] - ordered[i].coords[0], prev[1] - ordered[i].coords[1]) +
            (j + 1 < n
              ? Math.hypot(
                  ordered[j].coords[0] - ordered[j + 1].coords[0],
                  ordered[j].coords[1] - ordered[j + 1].coords[1],
                )
              : 0)
          const newEdge =
            Math.hypot(prev[0] - ordered[j].coords[0], prev[1] - ordered[j].coords[1]) +
            (j + 1 < n
              ? Math.hypot(
                  ordered[i].coords[0] - ordered[j + 1].coords[0],
                  ordered[i].coords[1] - ordered[j + 1].coords[1],
                )
              : 0)
          if (newEdge + 1e-3 < curEdge) {
            let l = i
            let r = j
            while (l < r) {
              const tmp = ordered[l]
              ordered[l] = ordered[r]
              ordered[r] = tmp
              l++
              r--
            }
            improved = true
          }
        }
      }
    }
  }

  return ordered
}

/** 12 ближайших ненайденных точек из категорий денег, коллекций и редких авто. */
export function buildNearbyLootRoute(
  start: [number, number],
  allMarkers: MarkerData[],
  found: Set<string>,
  limit = 12,
): MarkerData[] {
  const candidates = allMarkers.filter(
    (m) => !found.has(m.id) && LOOT_ROUTE_CATS.has(m.category),
  )
  candidates.sort((a, b) => dist2(start, a.coords) - dist2(start, b.coords))
  return nearestNeighborOrder(start, candidates.slice(0, limit))
}

/** До 30 ненайденных активных точек, попадающих в текущую область экрана. */
export function buildViewportRoute(
  start: [number, number],
  visibleMarkers: MarkerData[],
  bounds: L.LatLngBounds,
  found: Set<string>,
  limit = 30,
): MarkerData[] {
  const inView = visibleMarkers.filter(
    (m) => !found.has(m.id) && bounds.contains(m.coords),
  )
  if (inView.length > limit) {
    inView.sort((a, b) => dist2(start, a.coords) - dist2(start, b.coords))
  }
  return nearestNeighborOrder(start, inView.slice(0, limit))
}

/** Общая длина маршрута в игровых метрах. */
export function routeLengthMeters(
  start: [number, number] | null,
  stops: MarkerData[],
): number {
  if (stops.length === 0) return 0
  let total = 0
  let prev = start ?? stops[0].coords
  const firstIdx = start ? 0 : 1
  for (let i = firstIdx; i < stops.length; i++) {
    total += Math.hypot(stops[i].coords[0] - prev[0], stops[i].coords[1] - prev[1]) * METERS_PER_PX
    prev = stops[i].coords
  }
  return Math.round(total)
}

export function formatMeters(meters: number, lang: Lang = 'en'): string {
  if (meters >= 1000) {
    const km = (meters / 1000).toFixed(2)
    return lang === 'en' ? `${km} km` : `${km} км`
  }
  return lang === 'en' ? `${Math.round(meters)} m` : `${Math.round(meters)} м`
}

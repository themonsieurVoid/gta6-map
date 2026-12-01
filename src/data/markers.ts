import type { MarkerData } from '../types'
import data from './markers.json'

/**
 * Метки карты Леониды. Источник: scripts/import_gtavi.py (raw_data/ -> markers.json).
 * coords: [y, x] в нативных мировых метрах GTA VI (1:1 с тайлами gtadb.org).
 */
export const MARKERS = data as unknown as MarkerData[]

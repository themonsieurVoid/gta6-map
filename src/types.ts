export type GroupId = 'video' | 'heist' | 'transport' | 'fun' | 'collect' | 'places' | 'single'
export type QuickKey = 'video' | 'cars' | 'money' | 'weapons'

export interface Category {
  id: string
  name: string
  group: GroupId
  color: string
  icon: string
  /** Быстрые фильтры, к которым относится вся категория */
  quick?: Exclude<QuickKey, 'video'>[]
}

export interface Group {
  id: GroupId
  name: string
  color: string
}

export interface MarkerData {
  id: string
  category: string
  title: string
  originalTitle?: string
  district?: string
  county?: string
  description: string
  /** [y, x] в нативных мировых метрах GTA VI (1:1 с тайлами gtadb.org) */
  coords: [number, number]
  video?: string
  image?: string
  images?: string[]
  hasVideo?: boolean
  custom?: boolean
}

export type Lang = 'en' | 'ru'
export type GroupId = 'video' | 'heist' | 'transport' | 'fun' | 'collect' | 'places' | 'single'
export type QuickKey = 'video' | 'cars' | 'money' | 'weapons'

export interface Category {
  id: string
  name_en: string
  name_ru: string
  group: GroupId
  color: string
  icon: string
  /** Quick filters that include this entire category */
  quick?: Exclude<QuickKey, 'video'>[]
}

export interface Group {
  id: GroupId
  name_en: string
  name_ru: string
  color: string
}

export interface MarkerData {
  id: string
  category: string
  title_en: string
  title_ru: string
  district?: string
  county?: string
  description_en: string
  description_ru: string
  /** [y, x] in native GTA VI world meters (1:1 with gtadb.org tiles) */
  coords: [number, number]
  video?: string
  image?: string
  images?: string[]
  hasVideo?: boolean
  custom?: boolean
}

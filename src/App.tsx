import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import MapView from './components/MapView'
import MapControls from './components/MapControls'
import TopBar, { type QuickKey } from './components/TopBar'
import FilterPanel from './components/FilterPanel'
import ChapterModal from './components/ChapterModal'
import CustomMarkerModal, { type CustomMarkerDraft } from './components/CustomMarkerModal'
import FoundMarkersModal from './components/FoundMarkersModal'
import InstallAppModal from './components/InstallAppModal'
import LegalModal, { type LegalTab } from './components/LegalModal'
import RouteModal from './components/RouteModal'
import SyncModal, { type SyncStatus } from './components/SyncModal'
import MarkerCard, { type NearbyItem } from './components/MarkerCard'
import { METERS_PER_PX } from './config/mapConfig'
import { CATEGORIES, CATEGORY_BY_ID } from './data/categories'
import { CHAPTER_BY_ID, CHAPTER_STORAGE_KEY, type ChapterId } from './data/chapters'
import { MARKERS } from './data/markers'
import { formatDistance, getMarkerTitle, useLang } from './i18n'
import {
  buildNearbyLootRoute,
  buildViewportRoute,
  formatMeters,
  nearestNeighborOrder,
  routeLengthMeters,
} from './utils/routePlanner'
import { buildMapUrl, parseMapUrl, replaceMapUrl } from './utils/urlSync'
import type { MarkerData } from './types'

const ALL_IDS = [...CATEGORIES.map((c) => c.id), 'custom']
const FOUND_KEY = 'gta6map.found'
const CUSTOM_KEY = 'gta6map.custom'
const PLAYER_POS_KEY = 'gta6map.playerPos'
const SYNC_CODE_KEY = 'sync_code'
const SYNC_UPDATED_AT_KEY = 'gta6map.syncUpdatedAt'
const SYNC_POLL_MS = 15_000
const MIN_AUTO_PULL_GAP_MS = 2_000

interface RemoteSyncPayload {
  code?: string
  foundIds?: unknown
  chapter?: unknown
  updatedAt?: unknown
}

type RemoteSyncResult =
  | { ok: true; code: string; foundIds: string[]; chapter: ChapterId | null; updatedAt: number }
  | { ok: false; status: number }

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false
  for (const v of a) {
    if (!b.has(v)) return false
  }
  return true
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** Normalizes legacy custom markers from localStorage ({ title, description } -> bilingual fields). */
function loadCustomMarkers(): MarkerData[] {
  const rawList = load<Array<Record<string, unknown>>>(CUSTOM_KEY, [])
  if (!Array.isArray(rawList)) return []
  return rawList
    .filter((item) => item && Array.isArray(item.coords) && item.coords.length === 2)
    .map((item) => {
      const legacyTitle = typeof item.title === 'string' ? item.title : ''
      const legacyDesc = typeof item.description === 'string' ? item.description : ''
      const titleEn = typeof item.title_en === 'string' ? item.title_en : legacyTitle || 'My Marker'
      const titleRu = typeof item.title_ru === 'string' ? item.title_ru : legacyTitle || 'Моя метка'
      const descEn = typeof item.description_en === 'string' ? item.description_en : legacyDesc
      const descRu = typeof item.description_ru === 'string' ? item.description_ru : legacyDesc
      return {
        id: String(item.id ?? `c${Date.now()}`),
        category: 'custom',
        title_en: titleEn,
        title_ru: titleRu,
        district: typeof item.district === 'string' ? item.district : 'Leonida',
        description_en: descEn,
        description_ru: descRu,
        coords: [Number(item.coords && (item.coords as unknown[])[0]), Number(item.coords && (item.coords as unknown[])[1])],
        ...(typeof item.image === 'string' && item.image ? { image: item.image } : {}),
        custom: true,
      }
    })
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return Boolean(nav.standalone) || window.matchMedia?.('(display-mode: standalone)').matches === true
}

function detectIos(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export default function App() {
  const { lang, t } = useLang()
  const initialUrl = useMemo(() => parseMapUrl(), [])
  const [map, setMap] = useState<L.Map | null>(null)
  const [query, setQuery] = useState('')
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(ALL_IDS))
  const [quick, setQuick] = useState<Set<QuickKey>>(() => new Set())
  const [hideFound, setHideFound] = useState(false)
  const [found, setFound] = useState<Set<string>>(() => new Set(load<string[]>(FOUND_KEY, [])))
  const [custom, setCustom] = useState<MarkerData[]>(loadCustomMarkers)
  const [chapterId, setChapterId] = useState<ChapterId | null>(() => {
    const saved = load<string | null>(CHAPTER_STORAGE_KEY, null)
    return saved && saved in CHAPTER_BY_ID ? (saved as ChapterId) : null
  })
  const [chapterOpen, setChapterOpen] = useState(false)
  const [foundOpen, setFoundOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selected, setSelected] = useState<MarkerData | null>(null)
  const [routeStart, setRouteStart] = useState<MarkerData | null>(null)
  const [routeEnd, setRouteEnd] = useState<MarkerData | null>(null)
  const [playerPos, setPlayerPos] = useState<[number, number] | null>(() => {
    const saved = load<[number, number] | null>(PLAYER_POS_KEY, null)
    return Array.isArray(saved) && saved.length === 2 && Number.isFinite(saved[0]) && Number.isFinite(saved[1])
      ? saved
      : null
  })
  const [pickPlayerMode, setPickPlayerMode] = useState(false)
  const [routeModalOpen, setRouteModalOpen] = useState(false)
  const [plannedRoute, setPlannedRoute] = useState<MarkerData[]>([])
  const [activeStopIndex, setActiveStopIndex] = useState(0)
  const [addMode, setAddMode] = useState(false)
  const [pendingCustomCoords, setPendingCustomCoords] = useState<[number, number] | null>(null)
  const [devMode, setDevMode] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [isStandalone, setIsStandalone] = useState(detectStandalone)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installModalOpen, setInstallModalOpen] = useState(false)
  const [syncCode, setSyncCode] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(SYNC_CODE_KEY)?.trim().toUpperCase()
      return saved && /^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(saved) ? saved : null
    } catch {
      return null
    }
  })
  const [syncOpen, setSyncOpen] = useState(false)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle')
  const [localEditSeq, setLocalEditSeq] = useState(0)
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null)
  const isIos = useMemo(detectIos, [])
  const deepLinkHandled = useRef(false)

  const foundRef = useRef(found)
  const chapterIdRef = useRef(chapterId)
  foundRef.current = found
  chapterIdRef.current = chapterId

  const lastSyncedUpdatedAtRef = useRef<number>(load<number>(SYNC_UPDATED_AT_KEY, 0))
  const pendingLocalDiffRef = useRef<{
    added: Set<string>
    removed: Set<string>
    chapterDirty: boolean
  }>({ added: new Set(), removed: new Set(), chapterDirty: false })
  const pullInFlightRef = useRef(false)
  const lastPullAtRef = useRef(0)
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => localStorage.setItem(FOUND_KEY, JSON.stringify([...found])), [found])
  useEffect(() => localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom)), [custom])
  useEffect(() => {
    if (chapterId) localStorage.setItem(CHAPTER_STORAGE_KEY, JSON.stringify(chapterId))
    else localStorage.removeItem(CHAPTER_STORAGE_KEY)
  }, [chapterId])
  useEffect(() => {
    if (playerPos) localStorage.setItem(PLAYER_POS_KEY, JSON.stringify(playerPos))
    else localStorage.removeItem(PLAYER_POS_KEY)
  }, [playerPos])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  // Sync browser tab title with active language & selected marker
  useEffect(() => {
    if (selected) {
      const mTitle = getMarkerTitle(selected, lang)
      document.title = selected.district ? `${mTitle} (${selected.district}) — ${t.siteTitle}` : `${mTitle} — ${t.siteTitle}`
    } else {
      document.title = t.siteTitle
    }
  }, [selected, lang, t.siteTitle])

  // Listen for PWA install prompt (Chrome / Edge / Android)
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const onAppInstalled = () => {
      setInstallPrompt(null)
      setIsStandalone(true)
      setInstallModalOpen(false)
      setToast(t.toastAppInstalled)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [t.toastAppInstalled])

  const handleInstallApp = useCallback(async () => {
    setFiltersOpen(false)
    if (installPrompt) {
      try {
        await installPrompt.prompt()
        const choice = await installPrompt.userChoice
        if (choice.outcome === 'accepted') {
          setInstallPrompt(null)
        }
      } catch {
        setInstallModalOpen(true)
      }
      return
    }
    setInstallModalOpen(true)
  }, [installPrompt])

  const closeInstallModal = useCallback(() => setInstallModalOpen(false), [])
  const openSync = useCallback(() => setSyncOpen(true), [])
  const closeSync = useCallback(() => setSyncOpen(false), [])
  const openLegalFromFilter = useCallback((tab: LegalTab) => {
    setFiltersOpen(false)
    setLegalTab(tab)
  }, [])
  const closeLegal = useCallback(() => setLegalTab(null), [])

  const saveSyncUpdatedAt = useCallback((ts: number) => {
    lastSyncedUpdatedAtRef.current = ts
    try {
      if (ts > 0) localStorage.setItem(SYNC_UPDATED_AT_KEY, JSON.stringify(ts))
      else localStorage.removeItem(SYNC_UPDATED_AT_KEY)
    } catch {
      // ignore storage errors
    }
  }, [])

  const fetchRemoteSync = useCallback(async (code: string): Promise<RemoteSyncResult> => {
    const res = await fetch(`/api/sync/${encodeURIComponent(code)}?_t=${Date.now()}`, {
      cache: 'no-store',
    })
    if (!res.ok) return { ok: false, status: res.status }
    const data = (await res.json()) as RemoteSyncPayload
    const foundIds = Array.isArray(data.foundIds)
      ? data.foundIds.filter((id): id is string => typeof id === 'string')
      : []
    const chapter =
      typeof data.chapter === 'string' && data.chapter in CHAPTER_BY_ID
        ? (data.chapter as ChapterId)
        : null
    const updatedAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0
    const resolvedCode = typeof data.code === 'string' ? data.code : code
    return { ok: true, code: resolvedCode, foundIds, chapter, updatedAt }
  }, [])

  /** Pulls latest cloud progress (GET /api/sync/:code) without triggering a counter POST. */
  const pullProgressFromCloud = useCallback(
    async (code: string, opts?: { force?: boolean; manual?: boolean }) => {
      if (pullInFlightRef.current) return
      const now = Date.now()
      if (!opts?.force && now - lastPullAtRef.current < MIN_AUTO_PULL_GAP_MS) return
      // Skip background pull if a local edit debounce is about to merge-and-push
      if (!opts?.force && pushTimerRef.current !== null) return

      pullInFlightRef.current = true
      lastPullAtRef.current = now
      if (opts?.manual) setSyncStatus('syncing')

      try {
        const remote = await fetchRemoteSync(code)
        if (!remote.ok) {
          if (opts?.manual) setSyncStatus('error')
          return
        }

        const isNewer = remote.updatedAt > lastSyncedUpdatedAtRef.current
        const hasPendingLocal =
          pendingLocalDiffRef.current.added.size > 0 ||
          pendingLocalDiffRef.current.removed.size > 0 ||
          pendingLocalDiffRef.current.chapterDirty

        if (isNewer || (opts?.force && !hasPendingLocal)) {
          const remoteSet = new Set(remote.foundIds)
          if (!setsEqual(remoteSet, foundRef.current)) {
            setFound(remoteSet)
          }
          if (remote.chapter !== chapterIdRef.current) {
            setChapterId(remote.chapter)
          }
          if (remote.updatedAt > 0) {
            saveSyncUpdatedAt(remote.updatedAt)
          }
        }
        setSyncStatus('synced')
      } catch {
        if (opts?.manual) setSyncStatus('error')
      } finally {
        pullInFlightRef.current = false
      }
    },
    [fetchRemoteSync, saveSyncUpdatedAt],
  )

  /** Safe merge-before-push: pulls newer remote marks first, applies local delta on top, then POSTs. */
  const pushProgressToCloud = useCallback(
    async (code: string) => {
      setSyncStatus('syncing')
      const addedSnap = new Set(pendingLocalDiffRef.current.added)
      const removedSnap = new Set(pendingLocalDiffRef.current.removed)
      const chapterDirtySnap = pendingLocalDiffRef.current.chapterDirty

      try {
        let mergedFound = new Set(foundRef.current)
        let mergedChapter: ChapterId | null = chapterIdRef.current

        // Check if another device updated the cloud copy more recently before pushing
        try {
          const remote = await fetchRemoteSync(code)
          if (remote.ok && remote.updatedAt > lastSyncedUpdatedAtRef.current) {
            mergedFound = new Set(remote.foundIds)
            addedSnap.forEach((id) => mergedFound.add(id))
            removedSnap.forEach((id) => mergedFound.delete(id))
            if (!chapterDirtySnap) {
              mergedChapter = remote.chapter
            }
            if (!setsEqual(mergedFound, foundRef.current)) {
              setFound(mergedFound)
            }
            if (mergedChapter !== chapterIdRef.current) {
              setChapterId(mergedChapter)
            }
          }
        } catch {
          // Proceed with local snapshot if pre-fetch check fails transiently
        }

        const res = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({
            code,
            foundIds: [...mergedFound],
            ...(mergedChapter ? { chapter: mergedChapter } : {}),
          }),
        })
        if (!res.ok) throw new Error('sync_failed')
        const data = (await res.json()) as { updatedAt?: number }
        if (typeof data.updatedAt === 'number') {
          saveSyncUpdatedAt(data.updatedAt)
        }
        // Clear only the diff items that were included in this push
        addedSnap.forEach((id) => pendingLocalDiffRef.current.added.delete(id))
        removedSnap.forEach((id) => pendingLocalDiffRef.current.removed.delete(id))
        if (chapterDirtySnap) {
          pendingLocalDiffRef.current.chapterDirty = false
        }
        setSyncStatus('synced')
      } catch {
        setSyncStatus('error')
      }
    },
    [fetchRemoteSync, saveSyncUpdatedAt],
  )

  // Auto-push ONLY on user-initiated local edits (debounced 1.5s) — never triggered by server pulls
  useEffect(() => {
    if (localEditSeq === 0 || !syncCode) return
    const timer = setTimeout(() => {
      pushTimerRef.current = null
      void pushProgressToCloud(syncCode)
    }, 1500)
    pushTimerRef.current = timer
    return () => {
      clearTimeout(timer)
      if (pushTimerRef.current === timer) pushTimerRef.current = null
    }
  }, [localEditSeq, syncCode, pushProgressToCloud])

  // Auto-pull on page load, tab return (visibilitychange / focus), and 15s active-tab polling
  useEffect(() => {
    if (!syncCode) return
    void pullProgressFromCloud(syncCode, { force: lastSyncedUpdatedAtRef.current === 0 })

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void pullProgressFromCloud(syncCode)
      }
    }
    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        void pullProgressFromCloud(syncCode)
      }
    }
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void pullProgressFromCloud(syncCode)
      }
    }, SYNC_POLL_MS)

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onFocus)
    }
  }, [syncCode, pullProgressFromCloud])

  const handleCreateSyncCode = useCallback(async () => {
    setSyncStatus('syncing')
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          foundIds: [...foundRef.current],
          ...(chapterIdRef.current ? { chapter: chapterIdRef.current } : {}),
        }),
      })
      if (!res.ok) throw new Error('sync_failed')
      const data = (await res.json()) as { code?: string; updatedAt?: number }
      if (!data.code) throw new Error('missing_code')
      pendingLocalDiffRef.current.added.clear()
      pendingLocalDiffRef.current.removed.clear()
      pendingLocalDiffRef.current.chapterDirty = false
      if (typeof data.updatedAt === 'number') saveSyncUpdatedAt(data.updatedAt)
      localStorage.setItem(SYNC_CODE_KEY, data.code)
      setSyncCode(data.code)
      setSyncStatus('synced')
      setToast(t.toastSyncCreated(data.code))
    } catch (err) {
      setSyncStatus('error')
      throw err
    }
  }, [saveSyncUpdatedAt, t])

  const handleSyncNow = useCallback(async () => {
    if (!syncCode) return
    const hasPendingLocal =
      pendingLocalDiffRef.current.added.size > 0 ||
      pendingLocalDiffRef.current.removed.size > 0 ||
      pendingLocalDiffRef.current.chapterDirty
    if (hasPendingLocal) {
      if (pushTimerRef.current) {
        clearTimeout(pushTimerRef.current)
        pushTimerRef.current = null
      }
      await pushProgressToCloud(syncCode)
      return
    }
    await pullProgressFromCloud(syncCode, { force: true, manual: true })
  }, [syncCode, pushProgressToCloud, pullProgressFromCloud])

  const handleRestoreSyncCode = useCallback(
    async (
      rawCode: string,
    ): Promise<{ ok: boolean; error?: 'not_found' | 'invalid' | 'network' }> => {
      const cleaned = rawCode.trim().toUpperCase().replace(/\s+/g, '')
      const normalized = /^[A-Z0-9]{6}$/.test(cleaned)
        ? `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`
        : cleaned
      if (!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(normalized)) {
        return { ok: false, error: 'invalid' }
      }
      try {
        const remote = await fetchRemoteSync(normalized)
        if (!remote.ok) {
          return { ok: false, error: remote.status === 404 ? 'not_found' : 'network' }
        }

        if (pushTimerRef.current) {
          clearTimeout(pushTimerRef.current)
          pushTimerRef.current = null
        }
        pendingLocalDiffRef.current.added.clear()
        pendingLocalDiffRef.current.removed.clear()
        pendingLocalDiffRef.current.chapterDirty = false

        setFound(new Set(remote.foundIds))
        setChapterId(remote.chapter)
        saveSyncUpdatedAt(remote.updatedAt)
        localStorage.setItem(SYNC_CODE_KEY, remote.code)
        setSyncCode(remote.code)
        setSyncStatus('synced')
        setSyncOpen(false)
        setToast(t.toastSyncRestored(remote.foundIds.length))
        return { ok: true }
      } catch {
        return { ok: false, error: 'network' }
      }
    },
    [fetchRemoteSync, saveSyncUpdatedAt, t],
  )

  const handleCopySyncCode = useCallback(
    (code: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(code)
          .then(() => setToast(t.toastSyncCopied(code)))
          .catch(() => setToast(code))
      } else {
        setToast(code)
      }
    },
    [t],
  )

  const handleUnlinkSyncCode = useCallback(() => {
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current)
      pushTimerRef.current = null
    }
    pendingLocalDiffRef.current.added.clear()
    pendingLocalDiffRef.current.removed.clear()
    pendingLocalDiffRef.current.chapterDirty = false
    saveSyncUpdatedAt(0)
    try {
      localStorage.removeItem(SYNC_CODE_KEY)
    } catch {
      // ignore storage errors
    }
    setSyncCode(null)
    setSyncStatus('idle')
    setToast(t.toastSyncUnlinked)
  }, [saveSyncUpdatedAt, t.toastSyncUnlinked])

  const allMarkers = useMemo(() => [...MARKERS, ...custom], [custom])

  const counts = useMemo(() => {
    const r: Record<string, number> = {}
    allMarkers.forEach((m) => (r[m.category] = (r[m.category] ?? 0) + 1))
    return r
  }, [allMarkers])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allMarkers.filter((m) => {
      if (!enabled.has(m.category)) return false
      if (hideFound && found.has(m.id)) return false
      if (q) {
        const cat = CATEGORY_BY_ID[m.category]
        const catNames = cat ? `${cat.name_en} ${cat.name_ru}` : 'my markers мои метки'
        const hay = `${m.title_en} ${m.title_ru} ${m.district ?? ''} ${m.county ?? ''} ${m.description_en} ${m.description_ru} ${catNames}`
        if (!hay.toLowerCase().includes(q)) return false
      }
      if (quick.size) {
        const ok = [...quick].some((k) =>
          k === 'video'
            ? m.hasVideo || m.category === 'video'
            : (CATEGORY_BY_ID[m.category]?.quick as string[] | undefined)?.includes(k),
        )
        if (!ok) return false
      }
      return true
    })
  }, [allMarkers, enabled, hideFound, found, query, quick])

  /** Smoothly centers the map on a marker with bottom-sheet / desktop-card offset. */
  const focusMarkerOnMap = useCallback(
    (m: MarkerData, minZoom?: number) => {
      if (!map) return
      const targetZoom = minZoom !== undefined ? Math.max(map.getZoom(), minZoom) : map.getZoom()
      const pt = map.project(m.coords, targetZoom)
      if (window.innerWidth < 768) {
        pt.y += Math.round(window.innerHeight * 0.23)
      } else {
        pt.x -= 140
      }
      const adjusted = map.unproject(pt, targetZoom)
      map.setView(adjusted, targetZoom, { animate: true })
    },
    [map],
  )

  const selectAndFocus = useCallback(
    (m: MarkerData, minZoom?: number) => {
      setSelected(m)
      focusMarkerOnMap(m, minZoom)
      const zoom = map ? (minZoom !== undefined ? Math.max(map.getZoom(), minZoom) : map.getZoom()) : 3.5
      replaceMapUrl(m.id, { zoom, y: m.coords[0], x: m.coords[1] })
    },
    [focusMarkerOnMap, map],
  )

  const handleSelectFromMap = useCallback(
    (m: MarkerData) => {
      const idx = plannedRoute.findIndex((s) => s.id === m.id)
      if (idx >= 0) setActiveStopIndex(idx)
      selectAndFocus(m)
    },
    [plannedRoute, selectAndFocus],
  )

  /** Jump to another marker (Nearby / More in Category / Chapter Tracker) and uncluster it. */
  const handleSelectOther = useCallback(
    (m: MarkerData) => {
      setEnabled((s) => (s.has(m.category) ? s : new Set(s).add(m.category)))
      if (hideFound && found.has(m.id)) setHideFound(false)
      selectAndFocus(m, 5)
    },
    [hideFound, found, selectAndFocus],
  )

  // Deep-link open via ?m=<id> (or ?marker=<id>) and #zoom/y/x on page load
  useEffect(() => {
    if (!map || deepLinkHandled.current) return
    deepLinkHandled.current = true
    const id = initialUrl.markerId
    if (!id) return
    const target = allMarkers.find((m) => m.id === id)
    if (!target) {
      setToast(t.toastMarkerNotFound)
      return
    }
    setEnabled((s) => (s.has(target.category) ? s : new Set(s).add(target.category)))
    setHideFound(false)
    setSelected(target)
    const targetZoom = initialUrl.view ? Math.max(initialUrl.view.zoom, 5) : 5
    setTimeout(() => {
      focusMarkerOnMap(target, targetZoom)
      replaceMapUrl(target.id, { zoom: targetZoom, y: target.coords[0], x: target.coords[1] })
    }, 140)
  }, [map, allMarkers, initialUrl, focusMarkerOnMap, t.toastMarkerNotFound])

  // Sync URL when closing card (drop ?m=, preserve #zoom/y/x)
  const syncUrlOnDeselect = useCallback(() => {
    if (!map) return
    const c = map.getCenter()
    replaceMapUrl(null, { zoom: map.getZoom(), y: c.lat, x: c.lng })
  }, [map])

  // Category < / > navigation
  const categoryPeers = useMemo(() => {
    if (!selected) return []
    const inVis = visible.filter((m) => m.category === selected.category)
    if (inVis.some((m) => m.id === selected.id)) return inVis
    const inAll = allMarkers.filter((m) => m.category === selected.category)
    return inAll.length ? inAll : [selected]
  }, [selected, visible, allMarkers])

  const categoryIdx = useMemo(() => {
    if (!selected) return 0
    const i = categoryPeers.findIndex((m) => m.id === selected.id)
    return i >= 0 ? i : 0
  }, [selected, categoryPeers])

  // 6 closest markers ("Nearby")
  const nearbyMarkers = useMemo<NearbyItem[]>(() => {
    if (!selected) return []
    const [sy, sx] = selected.coords
    const top: NearbyItem[] = []
    for (const m of allMarkers) {
      if (m.id === selected.id) continue
      const dist = Math.hypot(m.coords[0] - sy, m.coords[1] - sx) * METERS_PER_PX
      if (top.length < 6) {
        top.push({ marker: m, distance: dist })
        top.sort((a, b) => a.distance - b.distance)
      } else if (dist < top[5].distance) {
        top[5] = { marker: m, distance: dist }
        top.sort((a, b) => a.distance - b.distance)
      }
    }
    return top
  }, [selected, allMarkers])

  // Other spots in same category sorted by proximity
  const moreInCategory = useMemo<NearbyItem[]>(() => {
    if (!selected) return []
    const [sy, sx] = selected.coords
    const list: NearbyItem[] = []
    for (const m of allMarkers) {
      if (m.id === selected.id || m.category !== selected.category) continue
      list.push({
        marker: m,
        distance: Math.hypot(m.coords[0] - sy, m.coords[1] - sx) * METERS_PER_PX,
      })
    }
    list.sort((a, b) => a.distance - b.distance)
    return list
  }, [selected, allMarkers])

  const stepInCategory = useCallback(
    (delta: -1 | 1) => {
      if (categoryPeers.length <= 1) return
      const nextIdx = (categoryIdx + delta + categoryPeers.length) % categoryPeers.length
      const next = categoryPeers[nextIdx]
      if (next) selectAndFocus(next, 2.5)
    },
    [categoryPeers, categoryIdx, selectAndFocus],
  )

  const handlePrevInCategory = useCallback(() => stepInCategory(-1), [stepInCategory])
  const handleNextInCategory = useCallback(() => stepInCategory(1), [stepInCategory])

  const foundBuiltIn = useMemo(() => MARKERS.filter((m) => found.has(m.id)).length, [found])
  const foundMarkers = useMemo(
    () => allMarkers.filter((m) => found.has(m.id)),
    [allMarkers, found],
  )
  const disabledCount = ALL_IDS.length - enabled.size
  const activeFilters = disabledCount + quick.size + (hideFound ? 1 : 0)

  const openFilters = useCallback(() => setFiltersOpen(true), [])
  const closeFilters = useCallback(() => setFiltersOpen(false), [])
  const openFound = useCallback(() => setFoundOpen(true), [])
  const closeFound = useCallback(() => setFoundOpen(false), [])
  const handleShowFoundMarker = useCallback(
    (m: MarkerData) => {
      setFoundOpen(false)
      handleSelectOther(m)
    },
    [handleSelectOther],
  )
  const openChapter = useCallback(() => setChapterOpen(true), [])
  const closeChapter = useCallback(() => setChapterOpen(false), [])
  const handleSelectChapter = useCallback((id: ChapterId) => {
    setChapterId(id)
    pendingLocalDiffRef.current.chapterDirty = true
    setLocalEditSeq((v) => v + 1)
  }, [])
  const handleResetChapter = useCallback(() => {
    setChapterId(null)
    pendingLocalDiffRef.current.chapterDirty = true
    setLocalEditSeq((v) => v + 1)
  }, [])
  const handleJumpToChapterMarker = useCallback(
    (markerId: string) => {
      const target = allMarkers.find((m) => m.id === markerId)
      setChapterOpen(false)
      if (!target) {
        setToast(t.toastChapterMarkerNotFound)
        return
      }
      handleSelectOther(target)
    },
    [allMarkers, handleSelectOther, t.toastChapterMarkerNotFound],
  )
  const closeSelected = useCallback(() => {
    setSelected(null)
    syncUrlOnDeselect()
  }, [syncUrlOnDeselect])

  const toggleCategory = useCallback((id: string) => {
    setEnabled((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }, [])

  const toggleMany = useCallback((ids: string[], on: boolean) => {
    setEnabled((s) => {
      const n = new Set(s)
      ids.forEach((i) => (on ? n.add(i) : n.delete(i)))
      return n
    })
  }, [])

  const toggleQuick = useCallback((k: QuickKey) => {
    setQuick((s) => {
      const n = new Set(s)
      n.has(k) ? n.delete(k) : n.add(k)
      return n
    })
  }, [])

  const openRouteModal = useCallback(() => setRouteModalOpen(true), [])
  const closeRouteModal = useCallback(() => setRouteModalOpen(false), [])

  const activatePlannedRoute = useCallback(
    (stops: MarkerData[], startCoords: [number, number] | null) => {
      if (stops.length === 0) {
        setToast(t.toastNoUnfoundStops)
        return
      }
      setRouteStart(null)
      setRouteEnd(null)
      setPlannedRoute(stops)
      setActiveStopIndex(0)
      const first = stops[0]
      setSelected(first)
      const total = formatMeters(routeLengthMeters(startCoords, stops), lang)
      setToast(t.toastRouteBuilt(stops.length, total))

      if (map) {
        const pts: [number, number][] = [
          ...(startCoords ? [startCoords] : []),
          ...stops.map((s) => s.coords),
        ]
        if (pts.length >= 2) {
          map.fitBounds(L.latLngBounds(pts).pad(0.22), { animate: true, maxZoom: 3.5 })
        } else {
          focusMarkerOnMap(first, 2.5)
        }
        replaceMapUrl(first.id, { zoom: Math.max(map.getZoom(), 2), y: first.coords[0], x: first.coords[1] })
      }
    },
    [map, focusMarkerOnMap, lang, t],
  )

  const handlePickPlayerPos = useCallback(() => {
    setRouteModalOpen(false)
    setPickPlayerMode(true)
    setAddMode(false)
    setDevMode(false)
    setSelected(null)
    syncUrlOnDeselect()
    setToast(t.toastPickPlayer)
  }, [syncUrlOnDeselect, t.toastPickPlayer])

  const handleClearPlayerPos = useCallback(() => {
    setPlayerPos(null)
    setPickPlayerMode(false)
    setToast(t.toastPlayerCleared)
  }, [t.toastPlayerCleared])

  const handleBuildNearbyLoot = useCallback(() => {
    setRouteModalOpen(false)
    const origin: [number, number] =
      playerPos ?? (map ? [map.getCenter().lat, map.getCenter().lng] : [0, -1000])
    const stops = buildNearbyLootRoute(origin, allMarkers, found, 12)
    activatePlannedRoute(stops, playerPos ?? origin)
  }, [playerPos, map, allMarkers, found, activatePlannedRoute])

  const handleBuildViewportRoute = useCallback(() => {
    setRouteModalOpen(false)
    if (!map) return
    const bounds = map.getBounds()
    const center: [number, number] = [map.getCenter().lat, map.getCenter().lng]
    const origin: [number, number] = playerPos && bounds.contains(playerPos) ? playerPos : center
    const stops = buildViewportRoute(origin, visible, bounds, found, 30)
    activatePlannedRoute(stops, playerPos && bounds.contains(playerPos) ? playerPos : null)
  }, [map, playerPos, visible, found, activatePlannedRoute])

  const handleSelectRouteStop = useCallback(
    (index: number) => {
      const target = plannedRoute[index]
      if (!target) return
      setActiveStopIndex(index)
      selectAndFocus(target, 2.5)
    },
    [plannedRoute, selectAndFocus],
  )

  const handleNextRouteStop = useCallback(() => {
    if (plannedRoute.length === 0) return
    const len = plannedRoute.length
    let nextIdx = -1
    for (let step = 1; step <= len; step++) {
      const idx = (activeStopIndex + step) % len
      if (!found.has(plannedRoute[idx].id)) {
        nextIdx = idx
        break
      }
    }
    if (nextIdx === -1) {
      nextIdx = (activeStopIndex + 1) % len
    }
    setActiveStopIndex(nextIdx)
    selectAndFocus(plannedRoute[nextIdx], 2.5)
  }, [plannedRoute, activeStopIndex, found, selectAndFocus])

  const clearPlannedRoute = useCallback(() => {
    setPlannedRoute([])
    setActiveStopIndex(0)
    setPlayerPos(null)
    setPickPlayerMode(false)
  }, [])

  const toggleFound = useCallback(
    (id: string) => {
      const willBeFound = !found.has(id)
      if (willBeFound) {
        pendingLocalDiffRef.current.added.add(id)
        pendingLocalDiffRef.current.removed.delete(id)
      } else {
        pendingLocalDiffRef.current.removed.add(id)
        pendingLocalDiffRef.current.added.delete(id)
      }
      setFound((s) => {
        const n = new Set(s)
        n.has(id) ? n.delete(id) : n.add(id)
        return n
      })
      setLocalEditSeq((v) => v + 1)

      // Auto-advance to next stop on active planned route when current stop is marked Found
      if (willBeFound && plannedRoute.length > 0 && plannedRoute[activeStopIndex]?.id === id) {
        const len = plannedRoute.length
        let nextIdx = -1
        for (let step = 1; step < len; step++) {
          const idx = (activeStopIndex + step) % len
          const cand = plannedRoute[idx]
          if (cand.id !== id && !found.has(cand.id)) {
            nextIdx = idx
            break
          }
        }
        if (nextIdx !== -1) {
          const nextStop = plannedRoute[nextIdx]
          setTimeout(() => {
            setActiveStopIndex(nextIdx)
            selectAndFocus(nextStop, 2.5)
          }, 220)
        } else {
          setTimeout(() => {
            setPlannedRoute([])
            setActiveStopIndex(0)
            setPlayerPos(null)
            setPickPlayerMode(false)
            setToast(t.toastRouteCompleted)
          }, 260)
        }
      }
    },
    [found, plannedRoute, activeStopIndex, selectAndFocus, t.toastRouteCompleted],
  )

  const showAll = useCallback(() => {
    setEnabled(new Set(ALL_IDS))
    setHideFound(false)
    setQuick(new Set())
  }, [])

  const hideAll = useCallback(() => setEnabled(new Set()), [])
  const toggleHideFound = useCallback(() => setHideFound((v) => !v), [])
  const clearCustom = useCallback(() => {
    if (window.confirm(t.confirmClearCustom)) setCustom([])
  }, [t.confirmClearCustom])

  const handleCopyCoords = useCallback(
    (text: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => setToast(t.toastCoordsCopied(text)))
          .catch(() => setToast(t.toastCoordsFallback(text)))
      } else {
        setToast(t.toastCoordsFallback(text))
      }
    },
    [t],
  )

  const handleShare = useCallback(
    (m: MarkerData) => {
      const zoom = map ? Math.max(map.getZoom(), 3.5) : 3.5
      const rel = buildMapUrl(m.id, { zoom, y: m.coords[0], x: m.coords[1] })
      const url = `${window.location.origin}${rel}`
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(url)
          .then(() => setToast(t.toastLinkCopied))
          .catch(() => setToast(url))
      } else {
        window.prompt(t.toastCopyLinkPrompt, url)
      }
    },
    [map, t],
  )

  const calcDistance = useCallback(
    (a: [number, number], b: [number, number]) => {
      const meters = Math.hypot(a[0] - b[0], a[1] - b[1]) * METERS_PER_PX
      return formatDistance(meters, lang)
    },
    [lang],
  )

  const handleSetRouteStart = useCallback(
    (m: MarkerData) => {
      setPlannedRoute([])
      setRouteStart(m)
      if (routeEnd && routeEnd.id === m.id) {
        setRouteEnd(null)
        setToast(t.toastPointASet)
        return
      }
      if (routeEnd) {
        setToast(t.toastABRouteBuilt(calcDistance(m.coords, routeEnd.coords)))
        map?.fitBounds(L.latLngBounds([m.coords, routeEnd.coords]).pad(0.35), { animate: true })
      } else {
        setToast(t.toastPointASet)
      }
    },
    [routeEnd, map, calcDistance, t],
  )

  const handleSetRouteEnd = useCallback(
    (m: MarkerData) => {
      setPlannedRoute([])
      setRouteEnd(m)
      if (routeStart && routeStart.id === m.id) {
        setRouteStart(null)
        setToast(t.toastPointBSet)
        return
      }
      if (routeStart) {
        setToast(t.toastABRouteBuilt(calcDistance(routeStart.coords, m.coords)))
        map?.fitBounds(L.latLngBounds([routeStart.coords, m.coords]).pad(0.35), { animate: true })
      } else {
        setToast(t.toastPointBSet)
      }
    },
    [routeStart, map, calcDistance, t],
  )

  const clearRoute = useCallback(() => {
    setRouteStart(null)
    setRouteEnd(null)
    setPlayerPos(null)
    setPickPlayerMode(false)
  }, [])

  const handleMapClick = useCallback(
    (coords: [number, number]) => {
      const [y, x] = [Math.round(coords[0]), Math.round(coords[1])]
      if (pickPlayerMode) {
        const pos: [number, number] = [y, x]
        setPlayerPos(pos)
        setPickPlayerMode(false)
        if (plannedRoute.length > 0) {
          const remaining = plannedRoute.filter((m) => !found.has(m.id))
          const reordered = nearestNeighborOrder(pos, remaining.length > 0 ? remaining : plannedRoute)
          activatePlannedRoute(reordered, pos)
        } else {
          const stops = buildNearbyLootRoute(pos, allMarkers, found, 12)
          activatePlannedRoute(stops, pos)
        }
        return
      }
      if (devMode) {
        const text = `{ id: 'new', category: 'video', title_en: 'Title', title_ru: 'Название', description_en: '', description_ru: '', coords: [${y}, ${x}] },`
        navigator.clipboard
          ?.writeText(text)
          .then(() => setToast(t.toastDevCopied(y, x)))
          .catch(() => setToast(t.toastDevFallback(y, x)))
        return
      }
      if (addMode) {
        setAddMode(false)
        setPendingCustomCoords([y, x])
        return
      }
      setSelected(null)
      syncUrlOnDeselect()
    },
    [pickPlayerMode, plannedRoute, found, allMarkers, activatePlannedRoute, devMode, addMode, syncUrlOnDeselect, t],
  )

  const closeCustomModal = useCallback(() => setPendingCustomCoords(null), [])

  const handleSaveCustomMarker = useCallback(
    (draft: CustomMarkerDraft) => {
      if (!pendingCustomCoords) return
      const m: MarkerData = {
        id: `c${Date.now()}`,
        category: 'custom',
        title_en: draft.title,
        title_ru: draft.title,
        district: 'Leonida',
        description_en: draft.description,
        description_ru: draft.description,
        coords: pendingCustomCoords,
        custom: true,
        ...(draft.image ? { image: draft.image } : {}),
      }
      setCustom((c) => [...c, m])
      setEnabled((s) => (s.has('custom') ? s : new Set(s).add('custom')))
      setPendingCustomCoords(null)
      selectAndFocus(m)
      setToast(t.toastCustomAdded)
    },
    [pendingCustomCoords, selectAndFocus, t.toastCustomAdded],
  )

  const deleteCustom = useCallback(
    (id: string) => {
      setCustom((c) => c.filter((m) => m.id !== id))
      setRouteStart((prev) => (prev?.id === id ? null : prev))
      setRouteEnd((prev) => (prev?.id === id ? null : prev))
      setSelected(null)
      syncUrlOnDeselect()
    },
    [syncUrlOnDeselect],
  )

  const handleToggleSelectedFound = useCallback(() => {
    if (selected) toggleFound(selected.id)
  }, [selected, toggleFound])
  const handleShareSelected = useCallback(() => {
    if (selected) handleShare(selected)
  }, [selected, handleShare])
  const handleSelectedRouteStart = useCallback(() => {
    if (selected) handleSetRouteStart(selected)
  }, [selected, handleSetRouteStart])
  const handleSelectedRouteEnd = useCallback(() => {
    if (selected) handleSetRouteEnd(selected)
  }, [selected, handleSetRouteEnd])
  const handleDeleteSelected = useMemo(
    () => (selected?.custom ? () => deleteCustom(selected.id) : undefined),
    [selected, deleteCustom],
  )

  const routeDistance = routeStart && routeEnd ? calcDistance(routeStart.coords, routeEnd.coords) : null
  const hasTopRouteBanner = Boolean(plannedRoute.length > 0 || (routeStart && routeEnd && routeDistance))
  const chapterLabel = chapterId
    ? lang === 'en'
      ? CHAPTER_BY_ID[chapterId].shortLabel_en
      : CHAPTER_BY_ID[chapterId].shortLabel_ru
    : null

  const modeBtn = (on: boolean) =>
    `h-11 px-3.5 rounded-xl text-sm font-medium border shadow-lg flex items-center gap-2 transition-colors ${
      on ? 'bg-accent border-accent text-white' : 'bg-[#1A1525]/95 border-white/10 text-white/90 hover:border-accent/60'
    }`

  return (
    <div
      className={`relative w-[100vw] h-[100dvh] bg-[var(--ocean-color,#3090B0)] overflow-hidden ${
        addMode || devMode || pickPlayerMode ? 'crosshair' : ''
      }`}
    >
      <MapView
        markers={visible}
        found={found}
        selected={selected}
        routeStart={routeStart}
        routeEnd={routeEnd}
        playerPos={playerPos}
        plannedRoute={plannedRoute}
        activeStopIndex={activeStopIndex}
        initialView={initialUrl.view}
        onSelect={handleSelectFromMap}
        onSelectRouteStop={handleSelectRouteStop}
        onMapClick={handleMapClick}
        onReady={setMap}
      />

      <TopBar
        query={query}
        onQuery={setQuery}
        activeFilters={activeFilters}
        onOpenFilters={openFilters}
        syncCode={syncCode}
        syncStatus={syncStatus}
        onOpenSync={openSync}
        foundCount={foundBuiltIn}
        total={MARKERS.length}
        onOpenFound={openFound}
        chapterLabel={chapterLabel}
        onOpenChapter={openChapter}
        quick={quick}
        onToggleQuick={toggleQuick}
      />

      {/* Planned route progress pill (z-[950] above mobile MarkerCard z-[900]) */}
      {plannedRoute.length > 0 && (
        <div className="fixed z-[950] top-[7.5rem] left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#1A1525]/95 border border-accent/65 shadow-2xl shadow-black/70">
          <button
            onClick={() => handleSelectRouteStop(activeStopIndex)}
            className="flex items-center gap-1.5 text-left min-w-0"
            title={t.jumpCurrentStopTitle}
          >
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-accent text-[11px] font-black text-white shrink-0 tabular-nums">
              {activeStopIndex + 1}
            </span>
            <span className="text-xs sm:text-sm font-bold text-white whitespace-nowrap tabular-nums">
              {t.stopProgress(activeStopIndex + 1, plannedRoute.length)}
            </span>
          </button>
          <span className="w-px h-5 bg-white/15 shrink-0" />
          <button
            onClick={handleNextRouteStop}
            className="px-2.5 h-8 rounded-xl bg-accent hover:brightness-110 text-xs font-semibold text-white whitespace-nowrap transition-all"
          >
            {t.nextStopBtn}
          </button>
          <button
            onClick={clearPlannedRoute}
            className="px-2.5 h-8 rounded-xl bg-card hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/85 hover:text-white whitespace-nowrap transition-colors"
          >
            {t.finishRouteBtn}
          </button>
        </div>
      )}

      {/* Active A -> B route banner (z-[950] above mobile MarkerCard z-[900]) */}
      {plannedRoute.length === 0 && routeStart && routeEnd && routeDistance && (
        <div className="fixed z-[950] top-[7.5rem] left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#1A1525]/95 border border-accent/60 shadow-2xl shadow-black/70">
          <button
            onClick={() =>
              map?.fitBounds(L.latLngBounds([routeStart.coords, routeEnd.coords]).pad(0.35), { animate: true })
            }
            className="flex items-center gap-2 text-left min-w-0"
            title={t.showFullRouteTitle}
          >
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-accent text-[11px] font-black text-accent shrink-0">
              A
            </span>
            <span className="text-accent font-bold">→</span>
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-[11px] font-black text-white shrink-0">
              B
            </span>
            <span className="text-sm font-bold text-white whitespace-nowrap tabular-nums">{routeDistance}</span>
          </button>
          <span className="w-px h-5 bg-white/15 shrink-0" />
          <button
            onClick={clearRoute}
            className="px-2.5 py-1 rounded-xl bg-card hover:bg-accent/25 border border-white/10 text-xs font-semibold text-white whitespace-nowrap transition-colors"
          >
            {t.resetRouteBtn}
          </button>
        </div>
      )}

      {/* Bottom-left controls */}
      <div
        className={`absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[500] flex-col gap-2 items-start transition-all ${
          selected ? 'hidden md:flex md:left-[424px]' : 'flex left-3'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (pickPlayerMode) {
                setPickPlayerMode(false)
              } else {
                handlePickPlayerPos()
              }
            }}
            aria-label={t.pickPlayerAria}
            title={t.pickPlayerTitle}
            className={`w-11 h-11 rounded-2xl border shadow-lg flex items-center justify-center transition-colors ${
              pickPlayerMode
                ? 'bg-accent border-accent text-white'
                : playerPos
                  ? 'bg-[#1A1525]/95 border-accent text-accent hover:bg-accent/20'
                  : 'bg-[#1A1525]/95 border-white/10 text-white/90 hover:border-accent/60'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </button>

          <button
            onClick={openRouteModal}
            aria-label={t.routePlannerAria}
            title={t.routeTitle}
            className={`relative h-11 px-3.5 rounded-2xl border shadow-lg flex items-center gap-2 text-sm font-semibold transition-colors ${
              plannedRoute.length > 0
                ? 'bg-accent border-accent text-white'
                : 'bg-[#1A1525]/95 border-white/10 text-white/95 hover:border-accent/60'
            }`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="6" cy="19" r="3" />
              <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
              <circle cx="18" cy="5" r="3" />
            </svg>
            <span>{t.routeTitle}</span>
            {plannedRoute.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#1A1525] text-[11px] font-extrabold text-accent tabular-nums">
                {plannedRoute.length}
              </span>
            )}
          </button>
        </div>

        <button
          className={modeBtn(addMode)}
          onClick={() => {
            setAddMode((v) => !v)
            setDevMode(false)
            setPickPlayerMode(false)
            setSelected(null)
            syncUrlOnDeselect()
            if (!addMode) setToast(t.toastAddModeHint)
          }}
        >
          <span className="text-lg leading-none">＋</span> {addMode ? t.addMarkerPicking : t.addMarkerBtn}
        </button>
        <button
          className={modeBtn(devMode)}
          onClick={() => {
            setDevMode((v) => !v)
            setAddMode(false)
            setPickPlayerMode(false)
            setSelected(null)
            syncUrlOnDeselect()
            if (!devMode) setToast(t.toastDevModeHint)
          }}
        >
          <span className="font-mono text-xs">{'</>'}</span> {t.devModeBtn}
        </button>
      </div>

      <MapControls map={map} />

      <div className="hidden sm:inline-flex items-center gap-2 fixed z-[450] right-16 bottom-[max(0.75rem,env(safe-area-inset-bottom))] px-2.5 py-1 rounded-lg bg-[#1A1525]/85 border border-white/10 text-[10px] text-white/60">
        <button type="button" onClick={() => setLegalTab('about')} className="hover:text-white transition-colors">
          {t.legalAboutShort}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => setLegalTab('privacy')} className="hover:text-white transition-colors">
          {t.legalPrivacyShort}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => setLegalTab('terms')} className="hover:text-white transition-colors">
          {t.legalTermsShort}
        </button>
        <span className="text-white/25" aria-hidden="true">|</span>
        <a
          href="https://map.gtadb.org"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white transition-colors"
        >
          {t.mapCredit}
        </a>
      </div>

      {selected && (
        <MarkerCard
          marker={selected}
          found={found.has(selected.id)}
          categoryIndex={categoryIdx + 1}
          categoryTotal={categoryPeers.length}
          nearbyMarkers={nearbyMarkers}
          moreInCategory={moreInCategory}
          isRouteStart={routeStart?.id === selected.id}
          isRouteEnd={routeEnd?.id === selected.id}
          onPrevInCategory={handlePrevInCategory}
          onNextInCategory={handleNextInCategory}
          onSelectOther={handleSelectOther}
          onCopyCoords={handleCopyCoords}
          onToggleFound={handleToggleSelectedFound}
          onShare={handleShareSelected}
          onSetRouteStart={handleSelectedRouteStart}
          onSetRouteEnd={handleSelectedRouteEnd}
          onClose={closeSelected}
          onDelete={handleDeleteSelected}
        />
      )}

      <CustomMarkerModal
        coords={pendingCustomCoords}
        onSave={handleSaveCustomMarker}
        onClose={closeCustomModal}
      />

      <InstallAppModal open={installModalOpen} isIos={isIos} onClose={closeInstallModal} />

      <SyncModal
        open={syncOpen}
        syncCode={syncCode}
        syncStatus={syncStatus}
        foundCount={foundBuiltIn}
        onCreateCode={handleCreateSyncCode}
        onSyncNow={handleSyncNow}
        onRestoreCode={handleRestoreSyncCode}
        onCopyCode={handleCopySyncCode}
        onUnlinkCode={handleUnlinkSyncCode}
        onClose={closeSync}
      />

      <LegalModal tab={legalTab} onChangeTab={setLegalTab} onClose={closeLegal} />

      <RouteModal
        open={routeModalOpen}
        playerPos={playerPos}
        activeRouteCount={plannedRoute.length}
        onPickPlayerPos={handlePickPlayerPos}
        onClearPlayerPos={handleClearPlayerPos}
        onBuildNearbyLoot={handleBuildNearbyLoot}
        onBuildViewportRoute={handleBuildViewportRoute}
        onClearRoute={clearPlannedRoute}
        onClose={closeRouteModal}
      />

      <FoundMarkersModal
        open={foundOpen}
        foundMarkers={foundMarkers}
        totalBuiltIn={MARKERS.length}
        foundBuiltInCount={foundBuiltIn}
        onShowOnMap={handleShowFoundMarker}
        onUnmark={toggleFound}
        onClose={closeFound}
      />

      <ChapterModal
        open={chapterOpen}
        chapterId={chapterId}
        onSelectChapter={handleSelectChapter}
        onResetChapter={handleResetChapter}
        onJumpToMarker={handleJumpToChapterMarker}
        onClose={closeChapter}
      />

      <FilterPanel
        open={filtersOpen}
        onClose={closeFilters}
        enabled={enabled}
        counts={counts}
        onToggleCategory={toggleCategory}
        onToggleMany={toggleMany}
        onShowAll={showAll}
        onHideAll={hideAll}
        hideFound={hideFound}
        onToggleHideFound={toggleHideFound}
        customCount={custom.length}
        onClearCustom={clearCustom}
        showInstallButton={!isStandalone}
        onInstallApp={handleInstallApp}
        onOpenLegal={openLegalFromFilter}
      />

      {toast && (
        <div
          className={`fixed z-[1100] left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#1A1525]/95 border border-accent/60 text-sm shadow-xl whitespace-nowrap max-w-[calc(100vw-2rem)] truncate ${
            hasTopRouteBanner ? 'top-[10.75rem]' : 'top-28'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  )
}

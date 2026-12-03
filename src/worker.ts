import { CATEGORY_BY_ID } from './data/categories'
import markersJson from './data/markers.json'
import type { Lang, MarkerData } from './types'

interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>
}

interface KVNamespace {
  get(key: string): Promise<string | null>
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>
}

interface Env {
  ASSETS: Fetcher
  PROGRESS_KV: KVNamespace
}

interface CfElement {
  setInnerContent(content: string, options?: { html?: boolean }): CfElement
  setAttribute(name: string, value: string): CfElement
}

interface CfHTMLRewriter {
  on(selector: string, handlers: { element?(el: CfElement): void }): CfHTMLRewriter
  transform(response: Response): Response
}

declare const HTMLRewriter: {
  new (): CfHTMLRewriter
}

interface StoredSyncPayload {
  foundIds: string[]
  chapter?: string | null
  updatedAt: number
}

const MARKERS = markersJson as unknown as MarkerData[]
const MARKER_BY_ID = new Map<string, MarkerData>(MARKERS.map((m) => [m.id, m]))

// Excludes visually ambiguous characters: 0, O, 1, I
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const CODE_DIGITS = '23456789'
const SYNC_CODE_RE = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    },
  })
}

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function normalizeSyncCode(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '')
  if (SYNC_CODE_RE.test(cleaned)) return cleaned
  if (/^[A-Z0-9]{6}$/.test(cleaned)) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`
  }
  return null
}

function generateSyncCode(): string {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  const letters =
    CODE_LETTERS[bytes[0] % CODE_LETTERS.length] +
    CODE_LETTERS[bytes[1] % CODE_LETTERS.length] +
    CODE_LETTERS[bytes[2] % CODE_LETTERS.length]
  const digits =
    CODE_DIGITS[bytes[3] % CODE_DIGITS.length] +
    CODE_DIGITS[bytes[4] % CODE_DIGITS.length] +
    CODE_DIGITS[bytes[5] % CODE_DIGITS.length]
  return `${letters}-${digits}`
}

async function handleRobots(url: URL): Promise<Response> {
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${url.origin}/sitemap.xml\n`
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}

async function handleSitemap(url: URL): Promise<Response> {
  const origin = url.origin
  const parts: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `<url><loc>${xmlEscape(`${origin}/`)}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
  ]

  for (const m of MARKERS) {
    const loc = xmlEscape(`${origin}/?m=${encodeURIComponent(m.id)}`)
    parts.push(`<url><loc>${loc}</loc><priority>0.8</priority></url>`)
  }

  parts.push('</urlset>')

  return new Response(parts.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}

async function handlePostSync(request: Request, env: Env): Promise<Response> {
  if (!env.PROGRESS_KV) {
    return jsonResponse({ error: 'Sync storage is not configured' }, 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Invalid payload' }, 400)
  }

  const raw = body as { code?: unknown; foundIds?: unknown; chapter?: unknown }
  if (!Array.isArray(raw.foundIds)) {
    return jsonResponse({ error: 'foundIds must be an array' }, 400)
  }

  const foundIds = Array.from(
    new Set(
      raw.foundIds
        .filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 128)
        .slice(0, 20000),
    ),
  )

  const chapter =
    typeof raw.chapter === 'string' && raw.chapter.length <= 32 ? raw.chapter : undefined

  let code: string | null = null
  if (typeof raw.code === 'string' && raw.code.trim().length > 0) {
    code = normalizeSyncCode(raw.code)
    if (!code) {
      return jsonResponse({ error: 'Invalid sync code format' }, 400)
    }
  } else {
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = generateSyncCode()
      const existing = await env.PROGRESS_KV.get(candidate)
      if (existing === null) {
        code = candidate
        break
      }
    }
    if (!code) {
      return jsonResponse({ error: 'Failed to allocate unique sync code' }, 500)
    }
  }

  const payload: StoredSyncPayload = {
    foundIds,
    ...(chapter !== undefined ? { chapter } : {}),
    updatedAt: Date.now(),
  }

  await env.PROGRESS_KV.put(code, JSON.stringify(payload))
  return jsonResponse({ code, updatedAt: payload.updatedAt }, 200)
}

async function handleGetSync(rawCode: string, env: Env): Promise<Response> {
  if (!env.PROGRESS_KV) {
    return jsonResponse({ error: 'Sync storage is not configured' }, 503)
  }

  let decoded = rawCode
  try {
    decoded = decodeURIComponent(rawCode)
  } catch {
    return jsonResponse({ error: 'Invalid sync code' }, 400)
  }

  const code = normalizeSyncCode(decoded)
  if (!code) {
    return jsonResponse({ error: 'Sync code not found' }, 404)
  }

  const stored = await env.PROGRESS_KV.get(code)
  if (stored === null) {
    return jsonResponse({ error: 'Sync code not found' }, 404)
  }

  try {
    const parsed = JSON.parse(stored) as StoredSyncPayload
    return jsonResponse(
      {
        code,
        foundIds: Array.isArray(parsed.foundIds) ? parsed.foundIds : [],
        chapter: typeof parsed.chapter === 'string' ? parsed.chapter : null,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      },
      200,
    )
  } catch {
    return jsonResponse({ error: 'Corrupted sync payload' }, 500)
  }
}

function detectRequestLang(url: URL, request: Request): Lang {
  const param = url.searchParams.get('lang')?.toLowerCase()
  if (param === 'ru') return 'ru'
  if (param === 'en') return 'en'

  const accept = (request.headers.get('accept-language') ?? '').trim().toLowerCase()
  if (accept) {
    const primary = accept.split(',')[0]?.split(';')[0]?.trim() ?? ''
    if (/^(ru|uk|be)\b/.test(primary)) return 'ru'
  }
  return 'en'
}

function truncateDesc(text: string, maxLen = 165): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  const cut = clean.slice(0, maxLen - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

function formatLocation(m: MarkerData): string {
  const d = m.district?.trim()
  const c = m.county?.trim()
  if (d && c && d.toLowerCase() !== c.toLowerCase()) return `${d}, ${c}`
  return d || c || 'Leonida'
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // 1. SEO routes
    if (request.method === 'GET' && url.pathname === '/robots.txt') {
      return handleRobots(url)
    }
    if (request.method === 'GET' && url.pathname === '/sitemap.xml') {
      return handleSitemap(url)
    }

    // 2. Cloud Sync API
    if (url.pathname === '/api/sync') {
      if (request.method === 'POST') {
        return handlePostSync(request, env)
      }
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }
    if (url.pathname.startsWith('/api/sync/')) {
      if (request.method === 'GET') {
        const codePart = url.pathname.slice('/api/sync/'.length)
        return handleGetSync(codePart, env)
      }
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    // 3. Static assets + HTMLRewriter dynamic SEO/OG tags
    const assetResponse = await env.ASSETS.fetch(request)

    const contentType = assetResponse.headers.get('content-type') ?? ''
    if (!contentType.includes('text/html')) {
      return assetResponse
    }

    const lang = detectRequestLang(url, request)
    const markerId = url.searchParams.get('m') || url.searchParams.get('marker')
    const marker = markerId ? MARKER_BY_ID.get(markerId) : undefined

    const siteName = lang === 'ru' ? 'GTA 6 — Интерактивная карта Леониды' : 'GTA 6 Interactive Map — Leonida'
    let pageTitle = siteName
    let pageDesc =
      lang === 'ru'
        ? 'Интерактивная карта Леониды для GTA 6: более 5 800 точек — сейфы, коллекции, редкие авто, случайные встречи, трекер глав и планировщик маршрутов.'
        : 'Interactive Grand Theft Auto VI map of Leonida: 5,800+ locations including safes, collectibles, rare vehicles, random encounters, route planner, and story tracker.'
    let canonicalUrl = `${url.origin}/`
    let ogImage = `${url.origin}/og-cover.png`

    if (marker) {
      const mTitle = lang === 'ru' ? marker.title_ru || marker.title_en : marker.title_en || marker.title_ru
      const mDesc =
        lang === 'ru' ? marker.description_ru || marker.description_en : marker.description_en || marker.description_ru
      const loc = formatLocation(marker)
      const cat = CATEGORY_BY_ID[marker.category]
      const catName = cat ? (lang === 'ru' ? cat.name_ru : cat.name_en) : ''
      const suffix = lang === 'ru' ? 'GTA 6 Карта Леониды' : 'GTA 6 Interactive Map'

      pageTitle = `${mTitle}${marker.district ? ` (${marker.district})` : ''} — ${suffix}`
      const metaPrefix = catName ? `${catName} · ${loc}. ` : `${loc}. `
      pageDesc = truncateDesc(`${metaPrefix}${mDesc}`)
      canonicalUrl = `${url.origin}/?m=${encodeURIComponent(marker.id)}`

      const markerImg = marker.image || marker.images?.[0]
      if (markerImg && /^https?:\/\//i.test(markerImg)) {
        ogImage = markerImg
      }
    }

    const rewritten = new HTMLRewriter()
      .on('html', {
        element(el) {
          el.setAttribute('lang', lang)
        },
      })
      .on('title', {
        element(el) {
          el.setInnerContent(pageTitle)
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', pageDesc)
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', pageTitle)
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', pageDesc)
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', canonicalUrl)
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', ogImage)
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', pageTitle)
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', pageDesc)
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', ogImage)
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', canonicalUrl)
        },
      })
      .transform(assetResponse)

    const headers = new Headers(rewritten.headers)
    headers.set('Vary', 'Accept-Language')
    return new Response(rewritten.body, {
      status: rewritten.status,
      statusText: rewritten.statusText,
      headers,
    })
  },
}

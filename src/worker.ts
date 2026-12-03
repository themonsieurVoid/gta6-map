import { CATEGORY_BY_ID } from './data/categories'
import markersJson from './data/markers.json'
import type { Lang, MarkerData } from './types'

interface AssetsFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>
}

interface Env {
  ASSETS: AssetsFetcher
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

const MARKERS = markersJson as unknown as MarkerData[]
const MARKER_BY_ID = new Map<string, MarkerData>(MARKERS.map((m) => [m.id, m]))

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
      const mDesc = lang === 'ru' ? marker.description_ru || marker.description_en : marker.description_en || marker.description_ru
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

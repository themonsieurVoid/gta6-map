#!/usr/bin/env node
/**
 * Records vertical (9:16, 1080x1920) promo shorts from the production site with Playwright.
 *
 * Usage:
 *   npm run shorts -- <id1> <id2>   record specific markers by ID
 *   npm run shorts -- randy         one overview clip of all Randy's request cars
 *   npm run shorts -- route         only the "Route" planner demo
 *   npm run shorts                  5 auto-picked points (missables / codes) + 1 "Route" demo
 *
 * Env:
 *   SHORTS_BASE_URL  override target site (default https://vicecitypins.com)
 *   SHORTS_HEADED=1  show the browser window while recording
 *
 * Output (shorts-output/): <slug>.mp4 (or .webm without ffmpeg) + voiceovers.txt
 */
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'shorts-output')
const BASE_URL = (process.env.SHORTS_BASE_URL || 'https://vicecitypins.com').replace(/\/+$/, '')
const HEADED = process.env.SHORTS_HEADED === '1'

const VIEWPORT = { width: 430, height: 932 }
const VIDEO_SIZE = { width: 430, height: 932 }
const MIN_WORDS = 38
const MAX_WORDS = 45
const FINAL_LINE = "Track all missables, Randy's cars, and safe codes for free at vicecitypins.com."
const FILLERS = [
  'Save it to your list so you never have to backtrack.',
  'Mark it found and your progress syncs across all your devices.',
  'Screenshot the pin before you head out.',
]

const markers = JSON.parse(readFileSync(join(ROOT, 'src/data/markers.json'), 'utf8'))
const byId = new Map(markers.map((m) => [m.id, m]))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const wordCount = (s) => s.trim().split(/\s+/).filter(Boolean).length

// ---------------------------------------------------------------- selection

/** marker IDs listed under `missables` in src/data/chapters.ts */
function chapterMissableIds() {
  try {
    const src = readFileSync(join(ROOT, 'src/data/chapters.ts'), 'utf8')
    const ids = new Set()
    for (const block of src.matchAll(/missables:\s*\[([\s\S]*?)\n {4}\],/g)) {
      for (const m of block[1].matchAll(/markerId:\s*'([^']+)'/g)) ids.add(m[1])
    }
    return ids
  } catch {
    return new Set()
  }
}

const hasCode = (m) =>
  /\b(code|password|combination)\b/i.test(m.description_en) && /\d{3,}/.test(m.description_en)
const isMissableText = (m) => /missable/i.test(m.description_en)
const isRandyRequest = (m) => m.category === 'rare_cars' && /Randy's request/i.test(m.title_en)

function pickAuto(count = 5) {
  const chapterIds = chapterMissableIds()
  const scored = markers
    .filter((m) => !m.custom)
    .map((m) => {
      let score = 0
      if (chapterIds.has(m.id)) score += 4
      if (isMissableText(m)) score += 3
      if (hasCode(m)) score += 3 + (['safehouse', 'garages', 'safes'].includes(m.category) ? 1 : 0)
      return { m, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.m.id.localeCompare(b.m.id))
    .map((x) => x.m)
  const picked = scored.slice(0, count)
  if (picked.length < count) {
    for (const m of markers) {
      if (picked.length >= count) break
      if (m.category === 'easter' && !picked.includes(m)) picked.push(m)
    }
  }
  return picked
}

// ---------------------------------------------------------------- voiceover

const stripParens = (s) => s.replace(/\s*\([^)]*\)/g, '').replace(/\s+[—-]\s+/g, ', ').trim()
const locationOf = (m) => {
  const d = m.district?.trim()
  const c = m.county?.trim()
  return d && c && d.toLowerCase() !== c.toLowerCase() ? `${d}, ${c}` : d || c || 'Leonida'
}

/** Joins hook + body + trimmed description + closing line into 38–45 words. */
function fitScript(hook, body, description) {
  const cleaned = description
    .replace(/^Set:[^;]*;\s*/i, '')
    .replace(/\s+/g, ' ')
    .replace(/[“”"]/g, '')
    .trim()
  const fixed = wordCount(`${hook} ${body} ${FINAL_LINE}`)
  const budget = Math.max(0, MAX_WORDS - fixed)
  const tidy = (t) => t.replace(/[\s.,;:!?—-]+$/, '') + '.'

  // keep whole sentences while they fit
  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map((x) => x.trim()) ?? []
  let desc = ''
  for (const sentence of sentences) {
    const next = desc ? `${desc} ${sentence}` : sentence
    if (wordCount(next) > budget) break
    desc = next
  }
  // first sentence too long: cut at the last clause break (, ; : —) that fits
  if (!desc && sentences[0]) {
    const cut = sentences[0].split(' ').slice(0, budget).join(' ')
    const clause = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(';'), cut.lastIndexOf(':'), cut.lastIndexOf(' — '))
    desc = clause > 20 ? cut.slice(0, clause) : cut
  }

  const extras = []
  const compose = () => [hook, body, desc ? tidy(desc) : '', ...extras, FINAL_LINE].filter(Boolean).join(' ')
  let text = compose()
  for (const f of FILLERS) {
    if (wordCount(text) >= MIN_WORDS) break
    if (wordCount(text) + wordCount(f) > MAX_WORDS) continue
    extras.push(f)
    text = compose()
  }
  return text
}

function voiceoverFor(m) {
  const title = stripParens(m.title_en)
  const loc = locationOf(m)
  const chapterIds = chapterMissableIds()
  const missable = chapterIds.has(m.id) || isMissableText(m)
  if (isRandyRequest(m)) {
    return fitScript(
      'Stop! Do NOT miss this hidden car for Randy in Vice City.',
      `The ${title} is parked in ${loc}.`,
      m.description_en,
    )
  }
  if (hasCode(m)) {
    return fitScript(
      `Here is the exact code for ${title} — no 10-minute intro.`,
      `Head to ${loc}.`,
      m.description_en,
    )
  }
  if (missable) {
    return fitScript(
      `Stop! Do NOT miss ${title} before the story locks it away.`,
      `You'll find it in ${loc}.`,
      m.description_en,
    )
  }
  return fitScript(
    `Here is where to find ${title} in Leonida — no 10-minute intro.`,
    `Look in ${loc}.`,
    m.description_en,
  )
}

const ROUTE_SCRIPT =
  'Want the fastest loot run in Leonida? Drop your pin, hit Route, and the map chains the twelve nearest safes, collectibles, and rare cars into one short path. ' +
  'Follow the pink line. ' +
  FINAL_LINE

function randyOverviewScript(cars) {
  const n = cars.length
  return (
    `Stop! Do NOT miss these hidden cars for Randy in Vice City. ${n} rare targets are waiting, ` +
    'from Tempesta to Coquette D10 and Gauntlet Hellfire. ' +
    'Grab them before the final chapter. ' +
    FINAL_LINE
  )
}

// ---------------------------------------------------------------- recording

async function newRecordingContext(browser) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    locale: 'en-US',
    recordVideo: { dir: OUT_DIR, size: VIDEO_SIZE },
  })
  await context.addInitScript(() => {
    try {
      localStorage.setItem('gta6map.lang', 'en')
    } catch {
      /* ignore */
    }
    // Hide PWA install prompts / banners
    window.addEventListener(
      'beforeinstallprompt',
      (e) => {
        e.preventDefault()
        e.stopImmediatePropagation()
      },
      true,
    )
  })
  return context
}

/** Smoothly scrolls the marker card down and back up so title + description end in frame. */
async function scrollCard(page) {
  await page.evaluate(async () => {
    const el = document.querySelector('div[role="dialog"] .overflow-y-auto')
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    if (max <= 4) return
    const target = Math.min(max, 260)
    const animate = (from, to, ms) =>
      new Promise((res) => {
        const t0 = performance.now()
        const step = (t) => {
          const p = Math.min(1, (t - t0) / ms)
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
          el.scrollTop = from + (to - from) * e
          if (p < 1) requestAnimationFrame(step)
          else res()
        }
        requestAnimationFrame(step)
      })
    await animate(0, target, 2200)
    await new Promise((r) => setTimeout(r, 400))
    await animate(target, 0, 1400)
  })
}

async function openMarker(page, m, { zoomOutStart = true } = {}) {
  const [y, x] = m.coords
  // start zoomed out at the pin; the app animates to zoom 5 once ?m= is handled
  const hash = zoomOutStart ? `#2.5/${y}/${x}` : ''
  await page.goto(`${BASE_URL}/?m=${encodeURIComponent(m.id)}${hash}`, { waitUntil: 'load' })
  await page.waitForSelector('div[role="dialog"]', { timeout: 20000 })
  await sleep(1500) // let tiles load
}

async function recordMarker(browser, m) {
  const context = await newRecordingContext(browser)
  const page = await context.newPage()
  let file
  try {
    await openMarker(page, m)
    await sleep(1200) // smooth zoom-in finishes
    await scrollCard(page)
    await sleep(4000) // final frame
  } finally {
    file = await finishVideo(page, context, m.id)
  }
  return file
}

async function recordRandy(browser, cars) {
  const context = await newRecordingContext(browser)
  const page = await context.newPage()
  let file
  try {
    for (const car of cars) {
      await openMarker(page, car)
      await sleep(900)
      await scrollCard(page)
      await sleep(1200)
    }
    await sleep(2000)
  } finally {
    file = await finishVideo(page, context, 'randy-overview')
  }
  return file
}

async function recordRoute(browser) {
  const context = await newRecordingContext(browser)
  const page = await context.newPage()
  let file
  try {
    // Start over Vice City so the route has plenty of nearby targets
    await page.goto(`${BASE_URL}/#3/1000/-900`, { waitUntil: 'load' })
    await sleep(2500)
    await page.locator('button[aria-label="Route planner"]').click()
    await sleep(1200)
    await page.getByText('I am here: tap map to set player position').click()
    await sleep(900)

    // click the map until the planner reports a route (a cluster/pin click does not count)
    const stop = page.getByText(/Stop \d+ of \d+/)
    const spots = [
      [215, 440], [140, 480], [290, 420], [180, 380], [260, 520], [120, 360], [310, 560], [215, 300],
    ]
    for (const [px, py] of spots) {
      await page.mouse.click(px, py)
      try {
        await stop.first().waitFor({ state: 'visible', timeout: 1500 })
        break
      } catch {
        /* try next spot */
      }
    }
    if (!(await stop.first().isVisible())) throw new Error('Route was not built')
    await sleep(2500)

    // follow the pink line stop by stop
    const next = page.getByRole('button', { name: 'Next', exact: true })
    for (let i = 0; i < 5; i++) {
      // the route pill sits under the marker card on 360px-wide screens, so click programmatically
      await next.evaluate((el) => el.click())
      await sleep(2200)
    }
    await sleep(2500)
  } finally {
    file = await finishVideo(page, context, 'route-demo')
  }
  return file
}

// ---------------------------------------------------------------- output

const FFMPEG = spawnSync('ffmpeg', ['-version']).status === 0

/** Closes the context (flushes the video), renames it and converts to mp4 when ffmpeg exists. */
async function finishVideo(page, context, slug) {
  const video = page.video()
  await context.close()
  const rawPath = await video.path()
  const webm = join(OUT_DIR, `${slug}.webm`)
  if (existsSync(webm)) rmSync(webm)
  renameSync(rawPath, webm)

  if (!FFMPEG) {
    console.log(`  ⚠ ffmpeg not found — kept ${slug}.webm`)
    return webm
  }
  const mp4 = join(OUT_DIR, `${slug}.mp4`)
  const r = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-i',
      webm,
      '-vf',
      'scale=1080:1920:flags=lanczos',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '20',
      '-movflags',
      '+faststart',
      mp4,
    ],
    { stdio: 'inherit' },
  )
  if (r.status === 0) {
    rmSync(webm)
    return mp4
  }
  console.log(`  ⚠ ffmpeg conversion failed — kept ${slug}.webm`)
  return webm
}

// ---------------------------------------------------------------- main

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== '--')
  mkdirSync(OUT_DIR, { recursive: true })

  /** @type {{slug:string,title:string,run:(b:any)=>Promise<string>,script:string}[]} */
  const jobs = []

  if (args.length === 1 && args[0].toLowerCase() === 'randy') {
    const cars = markers
      .filter(isRandyRequest)
      .sort((a, b) => a.id.localeCompare(b.id))
    if (cars.length === 0) throw new Error("No Randy's request cars found in markers.json")
    jobs.push({
      slug: 'randy-overview',
      title: `Randy's rare cars (${cars.length})`,
      run: (b) => recordRandy(b, cars),
      script: randyOverviewScript(cars),
    })
  } else if (args.length === 1 && args[0].toLowerCase() === 'route') {
    jobs.push({ slug: 'route-demo', title: 'Route planner demo', run: (b) => recordRoute(b), script: ROUTE_SCRIPT })
  } else if (args.length > 0) {
    for (const id of args) {
      const m = byId.get(id)
      if (!m) {
        console.warn(`✗ Unknown marker ID: ${id}`)
        continue
      }
      jobs.push({ slug: m.id, title: m.title_en, run: (b) => recordMarker(b, m), script: voiceoverFor(m) })
    }
    if (jobs.length === 0) throw new Error('No valid marker IDs given')
  } else {
    for (const m of pickAuto(5)) {
      jobs.push({ slug: m.id, title: m.title_en, run: (b) => recordMarker(b, m), script: voiceoverFor(m) })
    }
    jobs.push({ slug: 'route-demo', title: 'Route planner demo', run: (b) => recordRoute(b), script: ROUTE_SCRIPT })
  }

  console.log(`Recording ${jobs.length} short(s) from ${BASE_URL} → shorts-output/`)
  const browser = await chromium.launch({ headless: !HEADED })
  const lines = []
  let failed = 0
  try {
    for (const [i, job] of jobs.entries()) {
      console.log(`[${i + 1}/${jobs.length}] ${job.slug} — ${job.title}`)
      try {
        const file = await job.run(browser)
        const words = wordCount(job.script)
        console.log(`  ✓ ${file.replace(ROOT + '/', '')} (voiceover: ${words} words)`)
        lines.push(`=== ${job.slug} — ${job.title} ===`, `Video: ${file.split('/').pop()}`, `Words: ${words}`, job.script, '')
      } catch (err) {
        failed++
        console.error(`  ✗ ${job.slug} failed: ${err.message}`)
      }
    }
  } finally {
    await browser.close()
  }

  writeFileSync(join(OUT_DIR, 'voiceovers.txt'), lines.join('\n'), 'utf8')
  console.log(`Voiceovers saved to shorts-output/voiceovers.txt`)
  if (failed) process.exitCode = 1
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

/**
 * Makes public/og.png (1200 × 630): the picture shown when the site's link is
 * shared on Instagram, WhatsApp, iMessage, X and so on. It is rendered from
 * the real hero, so run it again whenever the name or tagline changes.
 *
 *   npm run build
 *   npm run og
 *
 * Needs Chrome or Edge installed (or CHROME_PATH pointing at one).
 */
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const serverEntry = join(root, '.output', 'server', 'index.mjs')
if (!existsSync(serverEntry)) {
  console.error('No build found. Run `npm run build` first.')
  process.exit(1)
}

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p))
if (!browser) {
  console.error('Chrome or Edge was not found. Set CHROME_PATH to the browser executable and try again.')
  process.exit(1)
}

const APP_PORT = 3999
const CARD_PORT = 3998
const app = `http://localhost:${APP_PORT}`
const profile = join(tmpdir(), `og-image-${Date.now()}`)
const shot = join(profile, 'og.png')

const server = spawn(process.execPath, [serverEntry], {
  env: { ...process.env, PORT: String(APP_PORT) },
  stdio: 'ignore',
})

async function homeHtml() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`${app}/`)
      if (res.ok) return await res.text()
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('The built site did not start.')
}

function cardHtml(page) {
  const css = page.match(/href="(\/assets\/app-[^"]+\.css)"/)?.[1]
  const defs = page.match(/<svg class="svg-defs"[\s\S]*?<\/svg>/)?.[0]
  const hero = page.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0]
  if (!css || !defs || !hero) throw new Error('Could not find the hero in the built page.')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${css}">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--paper); }
  .hero { padding: 34px 40px 0; }
  .hero__print { min-height: 0; height: 522px; padding: 44px 64px 48px; }
  .hero__name { font-size: 182px !important; margin-bottom: 18px; }
  .hero__tagline { font-size: 27px; }
  .hero__notes { padding: 12px 64px 0; }
  .hero__notes a { display: none; }
  .hero__shape--fern { width: 330px; left: auto; top: auto; right: 4%; bottom: -15%; rotate: -24deg; }
  .hero__shape--daisy { width: 150px; right: 33%; top: 10%; }
  .hero__shape--sprig { width: 190px; right: 12%; top: -8%; }
</style>
</head>
<body>${defs}${hero}</body>
</html>`
}

function run(cmd, args) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(cmd, args, { stdio: 'ignore' })
    child.on('error', reject)
    child.on('exit', (code) => (code === 0 ? resolveRun() : reject(new Error(`Browser exited with code ${code}`))))
  })
}

// A tiny same-origin server: the card page, plus everything else from the built site.
let card = ''
const cardServer = http.createServer(async (req, res) => {
  if (req.url === '/og-card.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    res.end(card)
    return
  }
  try {
    const upstream = await fetch(app + req.url)
    res.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/octet-stream' })
    res.end(Buffer.from(await upstream.arrayBuffer()))
  } catch {
    res.writeHead(502)
    res.end()
  }
})

try {
  mkdirSync(profile, { recursive: true })
  card = cardHtml(await homeHtml())
  await new Promise((r) => cardServer.listen(CARD_PORT, r))
  await run(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profile}`,
    '--window-size=1200,630',
    '--force-device-scale-factor=1',
    '--virtual-time-budget=5000',
    `--screenshot=${shot}`,
    `http://localhost:${CARD_PORT}/og-card.html`,
  ])
  if (!existsSync(shot)) throw new Error('The browser did not write a screenshot.')
  copyFileSync(shot, join(root, 'public', 'og.png'))
  console.log('Wrote public/og.png. Run `npm run build` again so the built site includes it.')
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  cardServer.close()
  server.kill()
  // The browser can hold the profile for a moment after exiting.
  setTimeout(() => rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }), 500)
}

import { chromium } from 'playwright-core'

/* Simulare PRODUCȚIE: build real (preview), tier implicit (high) — exact
   ce primește un vizitator Vercel. Măsurăm timing + erori + memorie. */
const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:4274/'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
let errs = 0
p.on('pageerror', (e) => { errs++; console.log('[pe]', String(e).slice(0, 150)) })
p.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('404')) console.log('[cerr]', m.text().slice(0, 140))
})

const t0 = Date.now()
await p.goto(url, { waitUntil: 'load', timeout: 60000 })
const loadMs = Date.now() - t0

await p.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 60000 })
const readyMs = Date.now() - t0
console.log(`load event: ${loadMs}ms · scena gata (preloader done): ${readyMs}ms`)

const mem = await p.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0]
  const res = performance.getEntriesByType('resource')
  const jsKB = res.filter((r) => r.name.endsWith('.js')).reduce((s, r) => s + r.transferSize, 0)
  return {
    domInteractive: Math.round(nav.domInteractive),
    jsTransferKB: Math.round(jsKB / 1024),
    jsRequests: res.filter((r) => r.name.endsWith('.js')).length,
    heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 'n/a',
  }
})
console.log('[perf]', JSON.stringify(mem))

await p.waitForTimeout(2500)
await p.screenshot({ path: `${out}/prod-hero.png` })

// scroll complet fara mouse — jank check prin frame timing
await p.evaluate(() => {
  const max = document.body.scrollHeight - innerHeight
  window.scrollTo(0, Math.floor(max * 0.5))
})
await p.waitForTimeout(1500)
await p.evaluate(() => {
  const max = document.body.scrollHeight - innerHeight
  window.scrollTo(0, Math.floor(max * 0.98))
})
await p.waitForTimeout(2000)
await p.screenshot({ path: `${out}/prod-finale.png` })

// long tasks aproximativ: masuram cat a blocat主 thread intr-o fereastra de 2s
const longTasks = await p.evaluate(async () => {
  let blocked = 0
  const t0 = performance.now()
  while (performance.now() - t0 < 2000) {
    const s = performance.now()
    await new Promise((r) => setTimeout(r, 50))
    const gap = performance.now() - s - 50
    if (gap > 100) blocked++
  }
  return blocked
})
console.log('[jank] ferestre blocate >100ms in 2s:', longTasks)
console.log('TOTAL ERRORS:', errs)
await browser.close()
console.log('DONE')

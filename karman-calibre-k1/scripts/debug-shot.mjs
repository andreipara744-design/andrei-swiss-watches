import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = process.argv[2] || 'http://localhost:5173/?tier=low'

const seen = new Map()
const logOnce = (tag, text) => {
  const k = `${tag}|${text.slice(0, 100)}`
  seen.set(k, (seen.get(k) || 0) + 1)
  if (seen.get(k) <= 2) console.log(tag, String(text).slice(0, 300))
}
const step = (s) => console.log(`-- ${s}`)

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
step('browser ok')
const page = await browser.newPage({ viewport: { width: 760, height: 480 } })
page.setDefaultTimeout(15000)

page.on('pageerror', (e) => logOnce('[pageerror]', String(e)))
page.on('console', (m) => {
  if (m.type() === 'error') {
    const txt = m.text()
    if (!txt.includes('useProgram') && !txt.includes('404') && !txt.includes('Read and write depth'))
      logOnce('[console.error]', txt)
  }
})

try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
  step('loaded html')
  await page.screenshot({ path: `${out}/debug-1-preloader.png` })

  await page.waitForFunction(() => document.querySelector('.preloader') === null, { timeout: 45000 })
  step('preloader done')
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `${out}/debug-2-hero.png` })
} catch (e) {
  console.log('STEP FAIL hero:', String(e).slice(0, 200))
}

try {
  for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(80) }
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${out}/debug-3-explode.png` })
  step('scrolled act II')

  await page.evaluate(() => window.scrollTo(0, (document.body.scrollHeight - innerHeight) * 0.82))
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${out}/debug-4-config.png` })
  step('configurator')

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${out}/debug-5-manifest.png` })
  step('manifest')
} catch (e) {
  console.log('STEP FAIL scroll:', String(e).slice(0, 200))
}

const dupes = [...seen.entries()].filter(([, c]) => c > 2).map(([k, c]) => `${k.split('|')[0]} x${c}`)
console.log('REPEATED:', JSON.stringify(dupes))
await browser.close()
console.log('DONE')

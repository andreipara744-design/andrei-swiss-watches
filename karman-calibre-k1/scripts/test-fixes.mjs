import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:5173/?tier=low'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.setDefaultTimeout(30000)
let errs = 0
page.on('pageerror', (e) => { errs++; console.log('[pageerror]', String(e).slice(0, 200)) })

await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 45000 })
await page.waitForTimeout(2500)

const gotoP = async (p, wait = 1900) => {
  await page.evaluate((prog) => {
    const max = document.body.scrollHeight - innerHeight
    window.scrollTo(0, Math.floor(max * prog))
  }, p)
  await page.waitForTimeout(wait)
}

// Bug 1 — close-up calibre (crispness dial): p=0.24 (sfârșit dolly-in Hull)
await gotoP(0.235)
await page.screenshot({ path: `${out}/fix1-closeup.png` })
console.log('fix1 ok')

// Bug 3 — exploded view complet: p=0.38
await gotoP(0.38)
await page.screenshot({ path: `${out}/fix3-explode.png` })
console.log('fix3 ok')

// Bug 4 — telemetry panel: p=0.70
await gotoP(0.7)
await page.screenshot({ path: `${out}/fix4-telemetry.png` })
console.log('fix4 ok')

// Bug 7 — configurator cobalt: p=0.80 + click
await gotoP(0.8)
await page.getByRole('button', { name: /Cobalt Vacuum/i }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/fix7-cobalt.png` })
console.log('fix7 ok')

// Bug 5 — statement: p=0.885 / allocation: p=0.975
await gotoP(0.885)
await page.screenshot({ path: `${out}/fix5-statement.png` })
await gotoP(0.975)
await page.screenshot({ path: `${out}/fix5-allocation.png` })
console.log('fix5 ok')

console.log('ERRORS:', errs)
await browser.close()
console.log('DONE')

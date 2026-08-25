import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:5173/?tier=low'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 760, height: 480 } })
page.setDefaultTimeout(30000)

let errs = 0
page.on('pageerror', (e) => { errs++; console.log('[pageerror]', String(e).slice(0, 250)) })
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('404')) console.log('[console.error]', m.text().slice(0, 200))
})

await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 45000 })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${out}/v2-hero.png` })
console.log('hero captured')

// Act 06 Finish
await page.evaluate(() => {
  const max = document.body.scrollHeight - innerHeight
  window.scrollTo(0, Math.floor(max * 0.84))
})
await page.waitForTimeout(2000)
await page.screenshot({ path: `${out}/v2-config-sidereal.png` })
console.log('sidereal captured')

// click Cobalt Vacuum -> tranziție 450ms + puls emissive
await page.getByRole('button', { name: /Cobalt Vacuum/i }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/v2-config-cobalt.png` })
console.log('cobalt captured')

// click Lunar Frost
await page.getByRole('button', { name: /Lunar Frost/i }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/v2-config-lunar.png` })
console.log('lunar captured')

// verificare stare material citibilă din pagină (aria-pressed)
const pressed = await page.evaluate(() =>
  [...document.querySelectorAll('.chip')].map((c) => ({
    label: c.textContent.trim(),
    pressed: c.getAttribute('aria-pressed'),
  }))
)
console.log('[aria]', JSON.stringify(pressed))

console.log('TOTAL PAGE ERRORS:', errs)
await browser.close()
console.log('DONE')

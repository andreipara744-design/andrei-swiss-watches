import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:5173/?tier=low'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 760, height: 480 } })
page.setDefaultTimeout(20000)
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 300)))

await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => document.querySelector('.preloader') === null, { timeout: 45000 })
await page.waitForTimeout(2500)

const gotoP = async (p) => {
  await page.evaluate((prog) => {
    const max = document.body.scrollHeight - innerHeight
    window.scrollTo(0, Math.floor(max * prog))
  }, p)
  await page.waitForTimeout(1800)
}

// Act II — explode complet (p~0.40)
await gotoP(0.40)
await page.screenshot({ path: `${out}/shot-explode.png` })
console.log('explode done')

// Act III — crystal sweep (p~0.62)
await gotoP(0.62)
await page.screenshot({ path: `${out}/shot-crystal.png` })
console.log('crystal done')

// Act V — configurator (p~0.84)
await gotoP(0.84)
await page.waitForTimeout(800)
await page.screenshot({ path: `${out}/shot-config.png` })
console.log('config done')

await browser.close()
console.log('DONE')

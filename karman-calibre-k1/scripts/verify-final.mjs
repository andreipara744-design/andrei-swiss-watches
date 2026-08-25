import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
let errs = 0
p.on('pageerror', (e) => { errs++; console.log('[pe]', String(e).slice(0, 150)) })
await p.goto('http://localhost:5173/?tier=low', { waitUntil: 'domcontentloaded' })
await p.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 45000 })
await p.waitForTimeout(3000)
await p.screenshot({ path: `${out}/final-aperture.png` })
console.log('ERRORS:', errs)
await browser.close()
console.log('DONE')

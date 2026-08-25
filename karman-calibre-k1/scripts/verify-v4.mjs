import { chromium } from 'playwright-core'

const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:5174/?tier=low'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
let errs = 0
p.on('pageerror', (e) => { errs++; console.log('[pe]', String(e).slice(0, 150)) })

await p.goto(url, { waitUntil: 'domcontentloaded' })
await p.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 60000 })
// prindem intro-ul cinematic la mijloc (macro + blur + lumini in aprindere)
await p.waitForTimeout(1200)
await p.screenshot({ path: `${out}/v4-intro-mid.png` })
// hero asezat dupa intro
await p.waitForTimeout(2600)
await p.screenshot({ path: `${out}/v4-hero.png` })
// act 3 (macro copy) — verificare suprapunere cu rail-ul din stanga
await p.evaluate(() => {
  const max = document.body.scrollHeight - innerHeight
  window.scrollTo(0, Math.floor(max * 0.51))
})
await p.waitForTimeout(1900)
await p.screenshot({ path: `${out}/v4-act3.png` })
console.log('TOTAL ERRORS:', errs)
await browser.close()
console.log('DONE')

import { chromium } from 'playwright-core'

/* Verificare FIX freeze: parcurgem zona care ingheta (Act 2 -> 5) pe
   buildul de productie si NUMARAM erorile GL din consola. */
const out = 'C:/Users/victo/Desktop/ai try/karman-calibre-k1'
const url = 'http://localhost:4274/'

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
let glErrors = 0
let pageErrors = 0
p.on('console', (m) => {
  const t = m.text()
  if (t.includes('GL_INVALID_OPERATION') || t.includes('glBlitFramebuffer')) glErrors++
})
p.on('pageerror', (e) => { pageErrors++; console.log('[pe]', String(e).slice(0, 150)) })

await p.goto(url, { waitUntil: 'load', timeout: 60000 })
await p.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 60000 })
await p.waitForTimeout(3000)

// trecem prin zona care ingheta: Calibre -> Macro -> Crystal -> Telemetry
const stops = [0.3, 0.4, 0.51, 0.6, 0.65, 0.73]
for (const s of stops) {
  await p.evaluate((v) => {
    const max = document.body.scrollHeight - innerHeight
    window.scrollTo(0, Math.floor(max * v))
  }, s)
  await p.waitForTimeout(1500)
  console.log(`p=${s} ok`)
}
await p.screenshot({ path: `${out}/freeze-fix.png` })

console.log(`GL_ERRORS: ${glErrors} · PAGE_ERRORS: ${pageErrors}`)
await browser.close()
console.log('DONE')

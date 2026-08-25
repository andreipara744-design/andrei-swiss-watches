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
p.on('pageerror', (e) => { errs++; console.log('[pe]', String(e).slice(0, 160)) })

await p.goto(url, { waitUntil: 'domcontentloaded' })
await p.waitForFunction(() => !document.querySelector('.preloader'), null, { timeout: 60000 })
await p.waitForTimeout(2500)

const gotoP = async (prog, w = 1800) => {
  await p.evaluate((v) => {
    const max = document.body.scrollHeight - innerHeight
    window.scrollTo(0, Math.floor(max * v))
  }, prog)
  await p.waitForTimeout(w)
}

// HERO
await p.screenshot({ path: `${out}/v3-hero.png` })
console.log('hero ok')

// MACRO (p≈0.51) + Geneva stripes
await gotoP(0.51)
await p.screenshot({ path: `${out}/v3-macro.png` })
console.log('macro ok')

// FINISH + configurator Lunar (relight + turntable + cascadă)
await gotoP(0.82)
await p.getByRole('button', { name: /Lunar Frost/i }).click()
await p.waitForTimeout(1000)
await p.screenshot({ path: `${out}/v3-finish-lunar.png` })
console.log('finish ok')

// LOUPE — hold click în Act Telemetry (p≈0.73)
await gotoP(0.73)
await p.mouse.move(720, 430)
await p.mouse.down()
await p.waitForTimeout(900)
await p.screenshot({ path: `${out}/v3-loupe.png` })
await p.mouse.up()
console.log('loupe ok')

// ALLOCATION — finale cu trails (p≈0.97)
await gotoP(0.97, 2400)
await p.screenshot({ path: `${out}/v3-finale.png` })
console.log('finale ok')

console.log('TOTAL ERRORS:', errs)
await browser.close()
console.log('DONE')

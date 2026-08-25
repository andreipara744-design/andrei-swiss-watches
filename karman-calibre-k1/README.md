# ANDREI Swiss Watches — MERIDIAN 01

Experiență single-page real-time 3D de vânzare pentru MERIDIAN 01 (flying
tourbillon, ediție de 88 piese, CHF 68’000) — React 18 · R3F 8 · drei 9 ·
three r170 · GSAP ScrollTrigger · Lenis · Vite 5. Renderer principal: **WebGL2**
(decizie documentată în `src/scene/Scene.jsx`). Zero asseturi externe:
geometrie + texturi 100% procedurale, fonturi bundle-uite local.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
npm run preview
```

Testare tier forțat: `?tier=high|mid|low` în URL.

## Hartă

| Act | Conținut | Unde |
|---|---|---|
| 00 Preloader | progres real pe milestone-uri | `src/ui/Preloader.jsx` |
| 01 Hero | wordmark 3D „ANDREI" + promise de brand | `Overlays.jsx` + `parts/Wordmark.jsx` |
| 02 Hull | argument de meșteșug | `Overlays.jsx` (ActOneCopy) |
| 03 Calibre | exploded view Z + leader lines dinamice | `Watch.jsx` + `AnchorTracker.jsx` |
| 04 Crystal | sweep matte→gloss uniform shader | `parts/materials.js` (`makeSweepable`) |
| 05 Telemetry | pagină de produs: spec complete + preț | `ui/GlassPanel.jsx` |
| 06 Finish | configurator live Sidereal / Cobalt Vacuum / Lunar Frost | `ui/Configurator.jsx` |
| 07 Manifest | closing de vânzare + REQUEST ALLOCATION | `Overlays.jsx` (Manifest) |

Master timeline unic scrubbed ~1100vh: `src/lib/timeline.js`.

## Decizii de inginerie documentate (nu compromisuri tăcute)

1. **WebGL2 primary** — stack-ul postprocessing pmndrs nu suportă WebGPURenderer;
   punctul de swap e marcat în `Scene.jsx`.
2. **AA = MSAA 4× (tier-3/2) + SMAA dedicat (tier-1)** — TAA cu acumulare
   temporală nu e expus de lib-ul postprocessing; hibridul MSAA+SMAA acoperă
   același obiectiv (fără shimmer pe micro-geometrie, fără smear).
3. **Fonturi** — Space Grotesk / Inter, echivalente licențiabile ulterior 1:1.
4. **Preloader pe milestone-uri reale** — proiectul nu are bytes de download;
   evenimentele sunt cele care blochează primul frame corect.

## Accesibilitate

Skip-link, sr-only `<h1>`, focus-visible amber, `aria-pressed` pe execuții,
live region, canvas `aria-hidden`, `prefers-reduced-motion` → pagină statică
completă (canvas înghețat, copy în flow normal).

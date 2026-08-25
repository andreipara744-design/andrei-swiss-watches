/* Act 03 (CALIBRE) — etichete cu linii leader DINAMICE ancorate în 3D.
   Poziția dot-ului, lungimea și unghiul liniei sunt scrise per-frame de
   scene/AnchorTracker.jsx; markup-ul e receptorul. */

const LABELS = [
  ['crystal', 'SAPPHIRE BOX DOME', 'IOR 1.77 · DISPERSION 0.15'],
  ['train', 'CALIBRE VAP.88', '31 JEWELS · HAND-FINISHED'],
  ['tourbillon', 'FLYING TOURBILLON', '28,800 VPH · 60S/REV'],
  ['plate', 'MAINPLATE', 'GRADE-5 · PERLAGE'],
]

export default function LeaderLabels() {
  return (
    <section className="leaders" data-ov="act2" aria-label="Act 03 — Calibre anatomy">
      {LABELS.map(([id, title, sub]) => (
        <div key={id} className="leader" data-leader={id} style={{ opacity: 0 }}>
          <span className="leader-dot" aria-hidden="true" />
          <span className="leader-line" aria-hidden="true" />
          <span className="leader-card">
            <strong>{title}</strong>
            <em>{sub}</em>
          </span>
        </div>
      ))}
    </section>
  )
}

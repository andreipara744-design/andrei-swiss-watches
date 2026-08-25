/* Act 05 — TELEMETRY: tratat ca pagină de produs. Panou „liquid glass"
   (blur 16px ca material, text perfect lizibil — fundal #0D1117 @62%
   sub blur, contrast ≥7:1 pe cel mai luminos cadru al scenei). */

const ROWS = [
  ['Reference', 'ASW·M01·88'],
  ['Calibre', 'VAP.88 · flying tourbillon · hand-wound'],
  ['Frequency', <><b data-count="4">0</b> Hz · <b data-count="28800">0</b> vph</>],
  ['Power reserve', <><b data-count="96">0</b> h</>],
  ['Jewels', <b data-count="31">0</b>],
  ['Case', <>Ø<b data-count="42">0</b> mm · grade-5 titanium</>],
  ['Thickness', <><b data-count="11.9" data-decimals="1">0</b> mm</>],
  ['Water resistance', <><b data-count="50">0</b> m</>],
  ['Crystal', 'Box sapphire, double anti-reflective'],
  ['Edition', <><b data-count="88">0</b> pieces · 3 executions</>],
]

export default function GlassPanel() {
  return (
    <section className="ov" data-ov="panel" aria-label="Act 05 — Telemetry">
      <aside className="glass panel col-7-12">
        <header className="panel-head" data-reveal>
          <p className="kicker">TELEMETRY</p>
          <h3 className="sub-display-sm">MERI 01</h3>
        </header>
        <dl className="spec-list">
          {ROWS.map(([term, value], i) => (
            <div className="spec-row" key={i} data-reveal>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div className="spec-row spec-price" data-reveal>
            <dt>Price</dt>
            <dd>
              <b data-count="200">0</b> EURO
              <span className="price-note"> incl. VAT</span>
            </dd>
          </div>
        </dl>
        <p className="panel-foot body-s" data-reveal>
          Allocation Q3 2026 · warranty 5 years
        </p>
      </aside>
    </section>
  )
}

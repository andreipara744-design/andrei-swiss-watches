/* Chrome persistent: brand top-left, meta top-right, rail de progres
   stânga (scaleY scris de master timeline în onUpdate) + toggle SOUND
   pentru „beat"-ul mecanic (Wow#4, implicit OPRIT). */
import { useState } from 'react'
import { toggleTick } from '../lib/tick.js'

export default function ProgressRail({ visible = true }) {
  const [sndOn, setSndOn] = useState(false)
  if (!visible) return null
  return (
    <>
      <header className="topbar">
        <div className="brand">
          ANDREI<span className="brand-sub">SWISS WATCHES</span>
        </div>
        <div className="top-meta body-s">GENÈVE · MMXXVI</div>
      </header>

      <button
        type="button"
        className={`sound-toggle body-s${sndOn ? ' is-on' : ''}`}
        aria-pressed={sndOn}
        aria-label={sndOn ? 'Mechanical tick on' : 'Mechanical tick off'}
        onClick={() => setSndOn(toggleTick())}
      >
        {sndOn ? 'TICK ON' : 'TICK OFF'}
      </button>

      <div className="rail" aria-hidden="true">
        <div className="rail-model">MERI&nbsp;01</div>
        <div className="rail-track">
          <div id="rail-fill" />
          <div className="rail-cap" />
        </div>
        <div id="rail-act">01 · HERO</div>
      </div>
    </>
  )
}

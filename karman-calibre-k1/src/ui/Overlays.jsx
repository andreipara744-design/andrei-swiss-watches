import gsap from 'gsap'
import { setState, useStore, announce, channels } from '../state/store.js'

/* =====================================================================
   Straturi DOM de copy — intenție COMERCIALĂ, text discret/editorial
   (Bug 6: body în Inter Light 300, paragrafe scurte).
   Bug 5: Manifestul e împărțit în două scene:
     - Act 07 MANIFEST   -> statement + citat fondator (fără preț)
     - Act 08 ALLOCATION -> preț scurt + CTA + footer
   ===================================================================== */

export function HeroOverlay() {
  return (
    <section className="ov" data-ov="hero" aria-label="Act 01 — Meridian 01">
      <div className="hero-block col-2-7">
        <p className="kicker">ANDREI SWISS WATCHES — GENÈVE</p>
        <h2 className="display hero-title">
          <span className="line-mask">
            <span data-hero-line>MERI</span>
          </span>
          <span className="line-mask">
            <span data-hero-line>01</span>
          </span>
        </h2>
        <p className="body hero-sub">Flying tourbillon — edition of 88</p>
      </div>
      <div className="scroll-cue" aria-hidden="true">
        <span className="cue-line" />
        <span className="cue-text">SCROLL</span>
      </div>
    </section>
  )
}

export function ActOneCopy() {
  return (
    <section className="ov" data-ov="act1" aria-label="Act 02 — The hull">
      <div className="copy col-7-12 copy-bottom">
        <p className="kicker">ACT I — THE HULL</p>
        <h3 className="sub-display">
          Grade-5 titanium.
          <br />
          Machined to 4 µm.
        </h3>
      </div>
    </section>
  )
}

/* Wow#3 — MACRO INSPECTION: copy minimal pentru actul de dive în mișcare. */
export function MacroCopy() {
  return (
    <section className="ov" data-ov="macro" aria-label="Act 04 — Macro inspection">
      <div className="copy col-1-5 copy-bottom">
        <p className="kicker">ACT II — MACRO INSPECTION</p>
        <h3 className="sub-display">
          Inside
          <br />
          the calibre.
        </h3>
      </div>
    </section>
  )
}

export function ActThreeCopy() {
  return (
    <section className="ov" data-ov="act3" aria-label="Act 04 — The crystal">
      <div className="copy col-1-5 copy-center">
        <p className="kicker">ACT III — THE CRYSTAL</p>
        <h3 className="sub-display">
          Frosted,
          <br />
          becoming clear.
        </h3>
      </div>
    </section>
  )
}

/* Act 07 — statement + citat. O singură idee pe scenă; mult spațiu negativ. */
export function ManifestStatement() {
  return (
    <section className="ov" data-ov="manifest" aria-label="Act 07 — Statement">
      <div className="manifest-inner">
        <p className="kicker">MERI 01 — EDITION OF 88 · BY APPLICATION ONLY</p>
        <h2 className="display manifest-title">Time, suspended.</h2>

        <blockquote className="founder-quote">
          “A tourbillon does not tell time. It argues with it.”
          <cite>— Victor Andrei Paraschiv, Owner &amp; Founder</cite>
        </blockquote>
      </div>
    </section>
  )
}

/* Act 08 — closing comercial: preț scurt, CTA, micro-copy, footer. */
export function ManifestClosing() {
  const reserved = useStore((s) => s.reserved)
  return (
    <section className="ov ov-closing" data-ov="closing" aria-label="Act 08 — Allocation">
      <div className="manifest-inner">
        <p className="body manifest-price">
          88 pieces · 3 executions · 200 EUR incl. VAT — cased by hand in Genève.
        </p>

        <button
          type="button"
          className={`cta${reserved ? ' is-done' : ''}`}
          onMouseEnter={() => {
            // Wow#4: pulsul emissive al punții de balans, sincron cu hover-ul
            gsap.fromTo(channels, { pulse: 1 }, { pulse: 0, duration: 0.7, ease: 'power2.out' })
          }}
          onClick={() => {
            if (reserved) return
            setState({ reserved: true })
            announce('Allocation requested. The Maison will contact you within 72 hours.')
          }}
        >
          {reserved ? 'Allocation requested' : 'Request allocation'}
        </button>
        <p className="cta-sub body-s">
          {reserved
            ? 'Received — the Maison responds within 72 hours.'
            : 'Response within 72 hours · No payment due today'}
        </p>

        <footer className="manifest-meta body-s">
          <span>ANDREI SWISS WATCHES — RUE DU RHÔNE 42, GENÈVE</span>
          <span>47.3769° N, 8.5417° E</span>
          <span>© MMXXVI ANDREI SA — VICTOR ANDREI PARASCHIV, OWNER &amp; FOUNDER</span>
        </footer>
      </div>
    </section>
  )
}


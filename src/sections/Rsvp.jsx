import { useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import gsap from 'gsap'
import { COPY, RSVP_ENDPOINT } from '../config.js'
import LocationMap from '../components/LocationMap.jsx'

// The leaf lives inside the panel (not a global overlay) so it can sit
// behind the RSVP text as a permanent background instead of dissolving
// away. Its swing-to-center motion is scroll-scrubbed — driven directly by
// how far #rsvp has scrolled into view — rather than an autoplaying
// timeline, so it tracks the scroll gesture in both directions.
export default function Rsvp({ ref }) {
  const { rsvp } = COPY
  const [names, setNames] = useState(() => Array.from({ length: rsvp.nameCount }, () => ''))
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const leafRef = useRef(null)
  const contentRef = useRef(null)

  // #stage no longer uses CSS scroll-snap at all (see useSoftSnap.js) — the
  // whole page just scrolls freely and glides to the nearest panel once it
  // settles. That means real, continuous scrollTop values exist the entire
  // way from #works to #rsvp, so the leaf can track them directly instead
  // of needing any custom wheel/touch handling of its own.
  useLayoutEffect(() => {
    const section = ref.current
    const stage = section.parentElement
    const leaf = leafRef.current
    const revealEls = contentRef.current?.querySelectorAll('[data-rsvp-reveal]') ?? []
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    gsap.set(leaf, { x: '30vh', y: '24vh', rotation: 24, scale: 0.5, transformOrigin: '50% 85%' })
    gsap.set(revealEls, { opacity: 0, y: 24 })

    if (prefersReducedMotion || !stage) {
      gsap.set(leaf, { x: 0, y: 0, rotation: -6, scale: 3.4 })
      gsap.set(revealEls, { opacity: 1, y: 0 })
      return
    }

    // Three-stage zoom-in, matching the reference sequence: small corner
    // peek → diagonal mid-frame → full-bleed macro texture. Explicit,
    // span-matched durations matter here: tl.progress() maps 0..1 to the
    // timeline's *total* duration, so leaving GSAP's default 0.5s duration
    // on these tweens would let it finish under the scroll range instead of
    // exactly when #rsvp is fully in view.
    const tl = gsap.timeline({ paused: true })
      .to(leaf, { x: '9vh', y: '7vh', rotation: 6, scale: 1.15, ease: 'none', duration: 0.55 }, 0)
      .to(leaf, { x: 0, y: 0, rotation: -6, scale: 3.4, ease: 'none', duration: 0.45 }, 0.55)
      .to(revealEls, { opacity: 1, y: 0, ease: 'none', stagger: 0.06, duration: 0.28 }, 0.72)

    let ticking = false
    const applyProgress = () => {
      ticking = false
      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = Math.min(1, Math.max(0, 1 - rect.top / vh))
      tl.progress(progress)
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(applyProgress)
    }

    applyProgress()
    stage.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      stage.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const handleChange = (index, value) => {
    setNames((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const filled = names.map((n) => n.trim()).filter(Boolean)
    if (filled.length === 0) {
      setStatus('Isi minimal satu nama ya.')
      return
    }

    const payload = { names: filled, submittedAt: new Date().toISOString() }
    setSubmitting(true)
    setStatus('Mengirim...')

    try {
      if (RSVP_ENDPOINT) {
        await fetch(RSVP_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        console.log('[RSVP demo mode] payload yang akan dikirim ke Google Sheets:', payload)
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
      setStatus(
        RSVP_ENDPOINT
          ? 'Terima kasih. Kehadiranmu sudah tercatat.'
          : 'Tersimpan (mode demo), cek console untuk lihat payload-nya.'
      )
      setNames(Array.from({ length: rsvp.nameCount }, () => ''))
    } catch (err) {
      setStatus('Gagal mengirim, coba lagi.')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="rsvp" className="section" ref={ref}>
      <div className="rsvp-leaf">
        <img ref={leafRef} src="/images/leaf.png" alt="" />
      </div>
      <div className="rsvp-content" ref={contentRef}>
        <h2 data-rsvp-reveal>{rsvp.title}</h2>
        <p className="rsvp-note" data-rsvp-reveal>{rsvp.note}</p>
        <form className="rsvp-form" data-rsvp-reveal onSubmit={handleSubmit}>
          <div className="rsvp-fields">
            {names.map((value, i) => (
              <div className="rsvp-field" key={i}>
                <label htmlFor={`rsvp-name-${i}`}>Nama Tamu {i + 1}</label>
                <input
                  id={`rsvp-name-${i}`}
                  type="text"
                  autoComplete="off"
                  value={value}
                  onChange={(e) => handleChange(i, e.target.value)}
                />
              </div>
            ))}
          </div>
          <div className="rsvp-submit-row">
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
            >
              {rsvp.submitLabel}
            </motion.button>
            <p className="rsvp-status" role="status" aria-live="polite">
              <AnimatePresence mode="wait">
                {status && (
                  <motion.span
                    key={status}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                  >
                    {status}
                  </motion.span>
                )}
              </AnimatePresence>
            </p>
          </div>
        </form>

        <div data-rsvp-reveal>
          <LocationMap
            location={rsvp.location}
            latitude={rsvp.latitude}
            longitude={rsvp.longitude}
          />
        </div>
      </div>
    </section>
  )
}

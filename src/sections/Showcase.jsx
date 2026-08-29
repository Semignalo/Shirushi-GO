import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { COPY } from '../config.js'

const EASE = [0.22, 1, 0.36, 1]

const riseIn = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

const stagger = (delayChildren = 0, staggerChildren = 0.09) => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
})

// Px each card is pushed down relative to the one beneath it, so the covered
// cards leave a visible top edge behind the active one.
const STACK_OFFSET = 12

// How much scroll each card gets. The section's height is derived from it via
// --cards / --card-scroll, and the snap stops are spaced by it, so bumping
// this alone makes the stack feel slower without touching any other math.
const CARD_SCROLL_VH = 78

/**
 * One card in the stack. Each instance owns its own useTransform calls, which
 * is why this is a component rather than inline JSX inside the parent's
 * .map() — hooks can't be called from a loop callback.
 *
 * `progress` is the track's scrollYProgress MotionValue, passed straight
 * through to `style` so Motion writes to the DOM on its own frame loop and
 * neither this component nor the parent re-renders while scrolling.
 *
 * Progress runs 0→1 over the section's scrollable length, which is `total`
 * card-scroll slices, so card `i` is seated at i / total. The slice after the
 * last card seats is its exit runway: nothing animates there while the section
 * scrolls away toward #form.
 */
function ShowcaseCard({ item, index, total, progress }) {
  const step = 1 / total
  const isLast = index === total - 1

  // Arrival: card `index` finishes sliding up exactly when its own slice
  // begins. Card 0's window starts below zero, so it is already seated at
  // rest rather than sliding in from an empty screen.
  const enterStart = (index - 0.85) * step
  const enterEnd = index * step

  // Departure: while the *next* card slides up, this one settles back —
  // shrinking and dimming so the stack reads as depth rather than a swap.
  // The last card has nothing coming over it, so its ranges collapse to a
  // no-op (same value at both ends) instead of being skipped conditionally.
  const coverStart = (index + 0.15) * step
  const coverEnd = (index + 1) * step

  const y = useTransform(progress, [enterStart, enterEnd], ['104%', '0%'])
  const scale = useTransform(progress, [coverStart, coverEnd], [1, isLast ? 1 : 0.92])
  const dim = useTransform(progress, [coverStart, coverEnd], [0, isLast ? 0 : 0.4])

  return (
    <motion.article
      className="showcase-card"
      style={{ y, scale, zIndex: index, top: index * STACK_OFFSET }}
    >
      <img
        className="showcase-card-img"
        src={item.image}
        alt=""
        loading={index === 0 ? 'eager' : 'lazy'}
        decoding="async"
      />
      <div className="showcase-card-scrim" />
      <motion.div className="showcase-card-veil" style={{ opacity: dim }} />

      <div className="showcase-card-body">
        <span className="showcase-tag">{item.tag}</span>
        <h3 className="showcase-card-title">{item.title}</h3>
        <p className="showcase-card-caption">{item.caption}</p>
      </div>
    </motion.article>
  )
}

/**
 * Reduced-motion path: the same cards as a plain vertical list that reveals on
 * entry, at natural height. Deliberately not the deck with its animation
 * switched off — that would leave these users swiping a stack that never moves.
 */
function ShowcaseStatic({ copy }) {
  return (
    <section id="showcase" data-static="true">
      <div className="showcase-head">
        <h2 className="showcase-title">{copy.title}</h2>
      </div>

      <motion.div
        className="showcase-list"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={stagger()}
      >
        {copy.items.map((item) => (
          <motion.article key={item.title} className="showcase-card" variants={riseIn}>
            <img className="showcase-card-img" src={item.image} alt="" loading="lazy" decoding="async" />
            <div className="showcase-card-scrim" />
            <div className="showcase-card-body">
              <span className="showcase-tag">{item.tag}</span>
              <h3 className="showcase-card-title">{item.title}</h3>
              <p className="showcase-card-caption">{item.caption}</p>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </section>
  )
}

/**
 * A tall section whose inner .showcase-pin sticks for the whole ride, so the
 * cards stack over one another as the page scrolls rather than scrolling past.
 * One-swipe-one-card comes from the page's own snapping: an invisible snap
 * target sits at each card's resting offset (see .showcase-snap-stop), and the
 * page is `mandatory` + `scroll-snap-stop: always`, which is what forbids a
 * fling from carrying over one.
 *
 * That only became possible once the page could be `mandatory`; while it was
 * `proximity`, `scroll-snap-stop` was inert and there was no way to brake a
 * fling here at all. Two earlier attempts failed for reasons worth not
 * repeating: clamping the document scroll from JS meant fighting iOS momentum
 * every frame (stiff and glitchy), and giving the deck its own nested scroller
 * snapped reliably but trapped the guest — the deck covers nearly the whole
 * section, and scroll chaining out of it never fired, so the last card had no
 * way through to #form. One scroller has no boundary to escape from.
 */
function ShowcaseDeck({ copy }) {
  const wrapperRef = useRef(null)

  // `container` is left off deliberately: it defaults to the document
  // scroller, which is `html` here (#stage uses overflow-x: clip precisely so
  // it never becomes a scroll container of its own).
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      id="showcase"
      ref={wrapperRef}
      style={{ '--cards': copy.items.length, '--card-scroll': `${CARD_SCROLL_VH}vh` }}
    >
      <div className="showcase-pin">
        <div className="showcase-head">
          <h2 className="showcase-title">{copy.title}</h2>
        </div>

        <div className="showcase-deck">
          {copy.items.map((item, i) => (
            <ShowcaseCard
              key={item.title}
              item={item}
              index={i}
              total={copy.items.length}
              progress={scrollYProgress}
            />
          ))}
        </div>

        {/* Tells the guest this pinned stretch has an end and how far in they
            are — without it, a pinned section can read as a stuck page. */}
        <div className="showcase-rail" aria-hidden="true">
          <motion.span className="showcase-rail-fill" style={{ scaleX: scrollYProgress }} />
        </div>
      </div>

      {/* The snap targets themselves: one per card, each parked at that card's
          resting offset. Absolutely positioned from the section's top edge —
          see the CSS for why in-flow would land them all 100dvh late. */}
      {copy.items.map((_, i) => (
        <div
          key={i}
          className="showcase-snap-stop"
          style={{ top: `calc(${i} * var(--card-scroll))` }}
          aria-hidden="true"
        />
      ))}
    </section>
  )
}

export default function Showcase() {
  const copy = COPY.showcase
  const shouldReduceMotion = useReducedMotion()

  // The hook returns null before it has read the media query, so test for
  // `true` explicitly rather than letting null fall into the static branch.
  return shouldReduceMotion === true
    ? <ShowcaseStatic copy={copy} />
    : <ShowcaseDeck copy={copy} />
}

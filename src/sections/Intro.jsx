import { Fragment } from 'react'
import { motion } from 'motion/react'
import { COPY } from '../config.js'

const EASE = [0.22, 1, 0.36, 1]

const riseIn = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

const bloomIn = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
}

const wordIn = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
}

const labelIn = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

const drawLine = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1, transition: { duration: 0.6, ease: EASE } },
}

// Orchestrates a group's own children; the group itself just inherits the
// hidden/visible label from its parent — `delay` offsets when the whole
// group starts (relative to #intro entering view), `stagger` spaces out
// its own children after that.
const group = (delay = 0, stagger = 0) => ({
  hidden: {},
  visible: { transition: { delayChildren: delay, staggerChildren: stagger } },
})

export default function Intro() {
  const { brand } = COPY
  const captionWords = brand.caption.split(' ')

  return (
    <motion.section
      id="intro"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={{ hidden: {}, visible: {} }}
    >
      <motion.div className="intro-cell intro-cell-bloom" aria-hidden="true" variants={group(0)}>
        <motion.img className="intro-bloom" src="/images/orchid.png" alt="" variants={bloomIn} />
      </motion.div>

      <motion.div className="intro-cell intro-cell-text" variants={group(0.4, 0.1)}>
        <motion.h2 className="intro-wordmark" variants={riseIn}>{brand.wordmark}</motion.h2>
        <motion.p className="intro-tagline" variants={riseIn}>
          {brand.taglinePrefix}
          <sup>{brand.taglineSup}</sup>
          {brand.taglineSuffix}
        </motion.p>
      </motion.div>

      <motion.div className="intro-cell intro-cell-caption" variants={group(0.8, 0.045)}>
        <p className="intro-caption">
          {captionWords.map((word, i) => (
            <Fragment key={i}>
              <motion.span className="caption-word" variants={wordIn}>{word}</motion.span>
              {i < captionWords.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </p>
      </motion.div>

      {/* Species label: appears last, once everything above has settled.
          The leader line and the name are separate absolutely-positioned
          elements (not nested inside one another) so the line's z-index
          can sit behind .intro-bloom while the name stays in front of it —
          this motion.div only orchestrates their timing, it has no
          position/z-index of its own so it can't trap them in one shared
          stacking context. */}
      <motion.div variants={group(2.3, 0.6)}>
        <motion.svg
          className="specimen-line"
          viewBox="0 0 40 61"
          fill="none"
          aria-hidden="true"
          variants={group(0)}
        >
          <motion.path d="M0 6 H28 V61" variants={drawLine} />
        </motion.svg>
        <motion.p className="specimen-name" variants={labelIn}>{brand.specimenName}</motion.p>
      </motion.div>
    </motion.section>
  )
}

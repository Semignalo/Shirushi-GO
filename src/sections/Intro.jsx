import { motion } from 'motion/react'
import { COPY } from '../config.js'

const EASE = [0.22, 1, 0.36, 1]

const riseIn = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

export default function Intro() {
  const { brand } = COPY

  return (
    <section id="intro">
      <motion.div
        className="intro-top"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.6 }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
      >
        <motion.span className="intro-eyebrow" variants={riseIn}>{brand.eyebrow}</motion.span>
        <motion.span className="intro-handle" variants={riseIn}>{brand.handle}</motion.span>
      </motion.div>

      <div className="intro-art" aria-hidden="true">
        <img className="intro-orchid" src="/images/orchid.png" alt="" />
        <img className="intro-leaf" src="/images/dried-leaf.png" alt="" />
      </div>

      <motion.div
        className="intro-copy"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5 }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.h2 className="intro-wordmark" variants={riseIn}>{brand.wordmark}</motion.h2>
        <motion.p className="intro-tagline" variants={riseIn}>
          {brand.taglinePrefix}
          <sup>{brand.taglineSup}</sup>
          {brand.taglineSuffix}
        </motion.p>
      </motion.div>
    </section>
  )
}

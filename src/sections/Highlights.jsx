import { motion } from 'motion/react'
import { COPY } from '../config.js'

const EASE = [0.22, 1, 0.36, 1]

const stagger = (delayChildren = 0, staggerChildren = 0.09) => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
})

const riseIn = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

export default function Highlights() {
  const { highlights } = COPY

  return (
    <section id="highlights" className="panel">
      <motion.div
        className="highlights-inner"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={stagger(0.1, 0.1)}
      >
        <div className="highlights-head">
          <motion.span className="section-eyebrow" variants={riseIn}>{highlights.eyebrow}</motion.span>
          <motion.h2 className="highlights-title" variants={riseIn}>{highlights.title}</motion.h2>
        </div>

        <ul className="highlights-list">
          {highlights.items.map((item, i) => (
            <motion.li className="highlights-item" key={item.title} variants={riseIn}>
              {/* Angka serif, bukan ikon: proyek ini tidak punya icon set dekoratif
                  (lucide hanya dipakai untuk 3 ikon fungsional di Form), dan angka
                  lebih menyatu dengan bahasa tipografi botani di section lain. */}
              <span className="highlights-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div className="highlights-text">
                <h3 className="highlights-item-title">{item.title}</h3>
                <p className="highlights-item-caption">{item.caption}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  )
}

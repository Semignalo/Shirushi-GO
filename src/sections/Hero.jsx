import { Fragment, useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useCountdown } from '../hooks/useCountdown.js'
import { EVENT_DATE, COPY } from '../config.js'

const EASE = [0.22, 1, 0.36, 1]

const dateLabel = new Date(EVENT_DATE).toLocaleDateString('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const stagger = (delayChildren = 0, staggerChildren = 0.09) => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
})

const riseIn = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

export default function Hero({ ref, active }) {
  const { hero } = COPY
  const { days, hours, minutes, seconds } = useCountdown(EVENT_DATE)
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (active) {
      video.play().catch(() => { /* autoplay blocked until user interacts */ })
    } else {
      video.pause()
    }
  }, [active])

  return (
    <section id="hero" className="panel" ref={ref}>
      <div className="hero-media" aria-hidden="true">
        <video ref={videoRef} muted loop playsInline preload="auto" poster="/images/hero-video-poster.jpg">
          <source src="/video/hero-bg.mp4" type="video/mp4" />
        </video>
      </div>

      <motion.div className="hero-top" initial="hidden" animate="visible" variants={stagger(0.1, 0.07)}>
        <motion.div className="hero-date" variants={stagger()} aria-label={dateLabel}>
          <motion.span variants={riseIn} aria-hidden="true">{hero.dateDay}</motion.span>
          <motion.span variants={riseIn} aria-hidden="true">{hero.dateMonth}</motion.span>
          <motion.span variants={riseIn} aria-hidden="true">{hero.dateYear}</motion.span>
        </motion.div>
        <motion.img className="hero-logo" src="/logo.png" alt="Shirushi" variants={riseIn} />
      </motion.div>

      <motion.div className="hero-bottom" initial="hidden" animate="visible" variants={stagger(0.3, 0.1)}>
        <motion.span className="hero-eyebrow" variants={riseIn}>{hero.eyebrow}</motion.span>

        <div className="hero-title-block">
          <span className="accent-bar" />
          <h1>
            {hero.title.map((line, i) => (
              <Fragment key={line}>
                <motion.span className="hero-title-line" variants={riseIn}>{line}</motion.span>
                {i < hero.title.length - 1 && <br />}
              </Fragment>
            ))}
          </h1>
        </div>

        <motion.p className="hero-meta" variants={riseIn}>
          {hero.meta.time} · {hero.meta.venue}
        </motion.p>

        <motion.div className="countdown" variants={stagger(0, 0.08)}>
          <motion.div className="countdown-item" variants={riseIn}><span>{days}</span><small>d</small></motion.div>
          <motion.div className="countdown-item" variants={riseIn}><span>{hours}</span><small>h</small></motion.div>
          <motion.div className="countdown-item" variants={riseIn}><span>{minutes}</span><small>m</small></motion.div>
          <motion.div className="countdown-item" variants={riseIn}><span>{seconds}</span><small>s</small></motion.div>
        </motion.div>

        <motion.div className="hero-scroll-hint" variants={riseIn}>
          <span>{hero.footer}</span>
          <ChevronDown size={20} strokeWidth={1.75} aria-hidden="true" />
        </motion.div>
      </motion.div>
    </section>
  )
}

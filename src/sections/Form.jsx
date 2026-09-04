import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { CheckCircle2, Download, Loader2, Share2 } from 'lucide-react'
import { COPY, RSVP_ENDPOINT } from '../config.js'
import { generateStoryImage } from '../lib/storyImage.js'
import { LocationMap } from '../components/LocationMap.jsx'

const EASE = [0.22, 1, 0.36, 1]

const riseIn = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

const stagger = (delayChildren = 0, staggerChildren = 0.09) => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
})

export default function Form() {
  const copy = COPY.form
  const [values, setValues] = useState({ name: '', phone: '' })
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [storyStatus, setStoryStatus] = useState('idle') // idle | generating | ready | error
  const [storyImageUrl, setStoryImageUrl] = useState(null)

  const updateField = (field) => (e) =>
    setValues((v) => ({ ...v, [field]: e.target.value }))

  async function runStoryGeneration(name) {
    setStoryStatus('generating')
    try {
      // Template-nya kecil (~10KB) jadi generate-nya nyaris instan — tanpa jeda
      // minimum ini, spinner tidak sempat kelihatan sebelum kartu langsung muncul.
      const [dataUrl] = await Promise.all([
        generateStoryImage(name),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ])
      setStoryImageUrl(dataUrl)
      setStoryStatus('ready')
    } catch {
      setStoryStatus('error')
    }
  }

  async function handleShare() {
    if (!storyImageUrl) return
    try {
      const res = await fetch(storyImageUrl)
      const blob = await res.blob()
      const file = new File([blob], 'shirushi-story.png', { type: 'image/png' })
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: COPY.brand.wordmark, text: copy.storyTitle })
      }
    } catch {
      // user cancelled or share failed silently — Download stays available
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('submitting')

    const payload = { name: values.name.trim(), phone: values.phone.trim() }

    try {
      if (!RSVP_ENDPOINT) {
        console.log('[RSVP demo mode]', payload)
        await new Promise((resolve) => setTimeout(resolve, 500))
      } else {
        // no-cors: Apps Script membalas dengan redirect 302 ke script.googleusercontent.com,
        // dan sebagian browser gagal membaca ulang response hasil redirect itu lewat mode
        // 'cors' default meski request aslinya sukses (baris tetap masuk ke sheet, browser
        // cuma gagal mem-parse response-nya). no-cors melewati validasi itu — response jadi
        // opaque (data.result tidak bisa dibaca), jadi sukses cukup ditandai fetch tidak throw.
        await fetch(RSVP_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        })
      }
      setStatus('success')
      runStoryGeneration(payload.name)
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="form">
      <motion.div
        className="form-header"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5 }}
        variants={stagger()}
      >
        <motion.span className="form-eyebrow" variants={riseIn}>{copy.eyebrow}</motion.span>
        <motion.h2 className="form-title" variants={riseIn}>{copy.title}</motion.h2>
        <motion.p className="form-subtitle" variants={riseIn}>{copy.subtitle}</motion.p>
      </motion.div>

      <AnimatePresence mode="wait">
        {status !== 'success' ? (
          <motion.form
            key="form"
            className="rsvp-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3, ease: EASE } }}
          >
            <div className="field">
              <input
                id="rsvp-name"
                type="text"
                placeholder=" "
                required
                value={values.name}
                onChange={updateField('name')}
              />
              <label htmlFor="rsvp-name">{copy.namePlaceholder}</label>
            </div>

            <div className="field">
              <input
                id="rsvp-phone"
                type="tel"
                placeholder=" "
                required
                value={values.phone}
                onChange={updateField('phone')}
              />
              <label htmlFor="rsvp-phone">{copy.phonePlaceholder}</label>
            </div>

            <button type="submit" className="btn-submit" disabled={status === 'submitting'}>
              {status === 'submitting' && <Loader2 className="btn-spinner" aria-hidden="true" />}
              {status === 'submitting' ? copy.submittingLabel : copy.submitLabel}
            </button>

            <p className="form-error" role="alert" aria-live="polite">
              {status === 'error' ? copy.errorMessage : ''}
            </p>
          </motion.form>
        ) : (
          <motion.div
            key="success"
            className="form-success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } }}
          >
            <CheckCircle2 className="form-success-icon" aria-hidden="true" />
            <h3>{copy.successTitle}</h3>
            <p>{copy.successMessage}</p>

            <div className="story-card">
              <p className="story-card-title">{copy.storyTitle}</p>
              <div className="story-preview" data-loading={storyStatus === 'generating' ? 'true' : 'false'}>
                {storyStatus === 'generating' && (
                  <div className="story-loader">
                    <Loader2 className="story-loader-icon" aria-hidden="true" />
                    <span>{copy.storyGeneratingLabel}</span>
                  </div>
                )}
                {storyImageUrl && <img src={storyImageUrl} alt="" />}
              </div>
              {storyStatus === 'ready' && (
                <div className="story-actions">
                  <a className="btn-submit" href={storyImageUrl} download="shirushi-story.png">
                    <Download size={16} aria-hidden="true" /> {copy.downloadLabel}
                  </a>
                  <button type="button" className="btn-share" onClick={handleShare}>
                    <Share2 size={16} aria-hidden="true" /> {copy.shareLabel}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="form-recap"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.4 }}
        variants={stagger(0.1, 0.08)}
      >
        <motion.span className="recap-eyebrow" variants={riseIn}>{copy.recap.eyebrow}</motion.span>

        <motion.div className="recap-row" variants={riseIn}>
          <span className="recap-label">Tanggal</span>
          <span className="recap-value">{copy.recap.dateLabel}</span>
        </motion.div>
        <motion.div className="recap-row" variants={riseIn}>
          <span className="recap-label">Waktu</span>
          <span className="recap-value">{copy.recap.timeLabel}</span>
        </motion.div>

        <motion.div variants={riseIn}>
          <LocationMap
            location={copy.recap.venue}
            latitude={copy.recap.latitude}
            longitude={copy.recap.longitude}
            mapsUrl={copy.recap.mapsUrl}
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

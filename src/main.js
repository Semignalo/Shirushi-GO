import gsap from 'gsap'
import { EVENT_DATE, RSVP_ENDPOINT, COPY } from './config.js'
import './style.css'

/* ---------------------------------------------------------
   Populate dummy copy from config.js
--------------------------------------------------------- */
function populateCopy() {
  const hero = COPY.hero
  document.querySelector('[data-day]').textContent = hero.dateDay
  document.querySelector('[data-month]').textContent = hero.dateMonth
  document.querySelector('[data-year]').textContent = hero.dateYear
  document.querySelector('[data-title]').textContent = hero.title.join('\n')
  document.querySelector('[data-quote]').textContent = hero.quote
  document.querySelector('[data-footer]').textContent = hero.footer

  const about = COPY.about
  document.querySelector('[data-about-title]').textContent = about.title
  document.querySelector('[data-about-tagline]').textContent = about.tagline
  document.querySelector('[data-about-eyebrow]').textContent = about.eyebrow
  document.querySelector('[data-about-card-title]').textContent = about.cardTitle
  document.querySelector('[data-about-card-body]').textContent = about.cardBody
  document.querySelector('[data-about-footer]').textContent = about.footer

  const works = COPY.works
  document.querySelector('[data-works-title]').textContent = works.title
  const tagsEl = document.querySelector('[data-works-tags]')
  tagsEl.innerHTML = works.tags.map((t) => `<span>${t}</span>`).join('')
  document.querySelector('[data-works-project-title]').textContent = works.projectTitle
  document.querySelector('[data-works-project-body]').textContent = works.projectBody
  document.querySelector('[data-works-location]').textContent = works.location

  const rsvp = COPY.rsvp
  document.querySelector('[data-rsvp-title]').textContent = rsvp.title
  document.querySelector('[data-rsvp-submit]').textContent = rsvp.submitLabel

  const fieldsEl = document.querySelector('[data-rsvp-fields]')
  fieldsEl.innerHTML = Array.from({ length: rsvp.nameCount }, (_, i) => `
    <div class="rsvp-field">
      <label for="rsvp-name-${i}">Nama Tamu ${i + 1}</label>
      <input id="rsvp-name-${i}" name="name-${i}" type="text" autocomplete="off" />
    </div>
  `).join('')
}

/* ---------------------------------------------------------
   Cover gate — tap to open, unlock scroll, try background music
--------------------------------------------------------- */
function initCoverGate() {
  const cover = document.getElementById('cover')
  const bgm = document.getElementById('bgm')
  const soundToggle = document.getElementById('sound-toggle')
  const iconOn = soundToggle.querySelector('[data-icon-on]')
  const iconOff = soundToggle.querySelector('[data-icon-off]')

  cover.addEventListener('click', () => {
    cover.classList.add('is-open')

    bgm.play()
      .then(() => { soundToggle.hidden = false })
      .catch(() => { /* no audio file yet, or autoplay blocked — stay silent */ })
  }, { once: true })

  soundToggle.addEventListener('click', () => {
    bgm.muted = !bgm.muted
    iconOn.toggleAttribute('hidden', bgm.muted)
    iconOff.toggleAttribute('hidden', !bgm.muted)
    soundToggle.setAttribute('aria-label', bgm.muted ? 'Unmute music' : 'Mute music')
  })
}

/* ---------------------------------------------------------
   Live countdown to EVENT_DATE
--------------------------------------------------------- */
function initCountdown() {
  const target = new Date(EVENT_DATE).getTime()
  const els = {
    days: document.querySelector('[data-cd="days"]'),
    hours: document.querySelector('[data-cd="hours"]'),
    minutes: document.querySelector('[data-cd="minutes"]'),
    seconds: document.querySelector('[data-cd="seconds"]')
  }
  const pad = (n) => String(Math.max(0, n)).padStart(2, '0')

  function tick() {
    const diff = target - Date.now()
    const clamped = Math.max(0, diff)
    const days = Math.floor(clamped / 86400000)
    const hours = Math.floor((clamped % 86400000) / 3600000)
    const minutes = Math.floor((clamped % 3600000) / 60000)
    const seconds = Math.floor((clamped % 60000) / 1000)
    els.days.textContent = pad(days)
    els.hours.textContent = pad(hours)
    els.minutes.textContent = pad(minutes)
    els.seconds.textContent = pad(seconds)
  }

  tick()
  setInterval(tick, 1000)
}

/* ---------------------------------------------------------
   Per-panel reveal animation + dot nav active state,
   driven by IntersectionObserver against the #stage scroller
--------------------------------------------------------- */
function initPanelObserver() {
  const stage = document.getElementById('stage')
  const panels = Array.from(document.querySelectorAll('.panel'))
  const dotButtons = Array.from(document.querySelectorAll('#dots button'))
  const revealed = new WeakSet()
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const panel = entry.target
      const dot = dotButtons.find((b) => b.dataset.target === panel.id)

      if (entry.isIntersecting) {
        dotButtons.forEach((b) => b.classList.remove('is-active'))
        dot?.classList.add('is-active')

        if (!revealed.has(panel)) {
          revealed.add(panel)
          const items = panel.querySelectorAll('[data-reveal]')
          if (prefersReducedMotion) {
            gsap.set(items, { opacity: 1, y: 0 })
          } else {
            gsap.fromTo(
              items,
              { opacity: 0, y: 28 },
              { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12 }
            )
          }
        }
      }
    })
  }, { root: stage, threshold: 0.55 })

  panels.forEach((panel) => observer.observe(panel))

  dotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  })
}

/* ---------------------------------------------------------
   RSVP form — posts to Google Sheets endpoint once configured,
   otherwise runs in demo mode (logs payload, fakes success)
--------------------------------------------------------- */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form')
  const status = document.getElementById('rsvp-status')
  const submitBtn = form.querySelector('button[type="submit"]')

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const names = Array.from(form.querySelectorAll('input[type="text"]'))
      .map((input) => input.value.trim())
      .filter(Boolean)

    if (names.length === 0) {
      status.textContent = 'Isi minimal satu nama ya.'
      return
    }

    const payload = { names, submittedAt: new Date().toISOString() }

    submitBtn.disabled = true
    status.textContent = 'Mengirim...'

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
      status.textContent = RSVP_ENDPOINT
        ? 'Terima kasih! Kehadiranmu sudah tercatat.'
        : 'Tersimpan (mode demo) — cek console untuk lihat payload-nya.'
      form.reset()
    } catch (err) {
      status.textContent = 'Gagal mengirim, coba lagi.'
      console.error(err)
    } finally {
      submitBtn.disabled = false
    }
  })
}

/* ---------------------------------------------------------
   Hero background video — loops muted, skipped under
   prefers-reduced-motion, paused while hero is off-screen
--------------------------------------------------------- */
function initHeroVideo() {
  const video = document.querySelector('.hero-media video')
  if (!video) return

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const tryPlay = () => video.play().catch(() => { /* autoplay blocked until user interacts */ })

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) tryPlay()
      else video.pause()
    })
  }, { threshold: 0.1 })
  observer.observe(document.getElementById('hero'))

  document.getElementById('cover').addEventListener('click', tryPlay, { once: true })
}

populateCopy()
initCoverGate()
initCountdown()
initPanelObserver()
initRsvpForm()
initHeroVideo()

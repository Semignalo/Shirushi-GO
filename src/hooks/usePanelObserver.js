import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export function usePanelObserver(stageRef, panelRefs, initialId = null) {
  const [activeId, setActiveId] = useState(initialId)
  const revealedRef = useRef(new WeakSet())

  useEffect(() => {
    const stage = stageRef.current
    const panels = panelRefs.map((r) => r.current).filter(Boolean)
    if (!stage || panels.length === 0) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const revealed = revealedRef.current

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return

        setActiveId(entry.target.id)

        if (!revealed.has(entry.target)) {
          revealed.add(entry.target)
          const items = entry.target.querySelectorAll('[data-reveal]')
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
      })
    // rootMargin carves out a thin horizontal band at the vertical center
    // of the viewport — whichever section's edge crosses that band is
    // "active". Robust across sections of very different natural heights
    // (unlike a fixed intersection-ratio threshold, which a section much
    // taller or shorter than the viewport could simply never satisfy).
    }, { root: stage, threshold: 0, rootMargin: '-45% 0px -45% 0px' })

    panels.forEach((panel) => observer.observe(panel))
    return () => observer.disconnect()
    // panelRefs/stageRef are stable ref objects supplied once by the caller
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return activeId
}

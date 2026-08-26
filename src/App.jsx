import { useRef } from 'react'
import DotNav from './components/DotNav.jsx'
import Hero from './sections/Hero.jsx'
import About from './sections/About.jsx'
import Works from './sections/Works.jsx'
import Rsvp from './sections/Rsvp.jsx'
import Experiment from './sections/Experiment.jsx'
import { usePanelObserver } from './hooks/usePanelObserver.js'

// 'experiment' is a test-only panel (not part of the real invitation flow) —
// appended last so it's easy to preview and just as easy to remove later.
const PANEL_IDS = ['hero', 'about', 'works', 'rsvp', 'experiment']

export default function App() {
  const stageRef = useRef(null)
  const heroRef = useRef(null)
  const aboutRef = useRef(null)
  const worksRef = useRef(null)
  const rsvpRef = useRef(null)
  const experimentRef = useRef(null)
  const panelRefs = useRef([heroRef, aboutRef, worksRef, rsvpRef, experimentRef]).current

  const activeId = usePanelObserver(stageRef, panelRefs, 'hero')

  const scrollToPanel = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div id="backdrop" />

      <DotNav panelIds={PANEL_IDS} activeId={activeId} onNavigate={scrollToPanel} />

      <main id="stage" ref={stageRef}>
        <Hero ref={heroRef} active={activeId === 'hero'} />
        <About ref={aboutRef} active={activeId === 'about'} />
        <Works ref={worksRef} active={activeId === 'works'} />
        <Rsvp ref={rsvpRef} active={activeId === 'rsvp'} />
        <Experiment ref={experimentRef} active={activeId === 'experiment'} />
      </main>
    </>
  )
}

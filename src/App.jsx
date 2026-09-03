import Hero from './sections/Hero.jsx'
import Highlights from './sections/Highlights.jsx'
import Intro from './sections/Intro.jsx'
import Showcase from './sections/Showcase.jsx'
import Form from './sections/Form.jsx'

export default function App() {
  return (
    <>
      <div id="backdrop" />

      {/* Urutan undangan: sampul (+ detail acara ringkas) → apa yang menanti →
          jembatan brand (Intro) → layanan (Showcase) → RSVP (+ lokasi lengkap). */}
      <main id="stage">
        <Hero active />
        <Highlights />
        <Intro />
        <Showcase />
        <Form />
      </main>
    </>
  )
}

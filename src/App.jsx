import Hero from './sections/Hero.jsx'
import Intro from './sections/Intro.jsx'
import Form from './sections/Form.jsx'

export default function App() {
  return (
    <>
      <div id="backdrop" />

      <main id="stage">
        <Hero active />
        <Intro />
        <Form />
      </main>
    </>
  )
}

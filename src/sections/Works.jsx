import { COPY } from '../config.js'

export default function Works({ ref }) {
  const { works } = COPY

  return (
    <section id="works" className="section" ref={ref}>
      <div className="works-content">
        <p className="works-kicker" data-reveal>{works.title}</p>
        <h2 data-reveal>{works.projectTitle}</h2>
        <p className="works-body" data-reveal>{works.projectBody}</p>
        <p className="works-location" data-reveal>{works.location}</p>
      </div>
    </section>
  )
}

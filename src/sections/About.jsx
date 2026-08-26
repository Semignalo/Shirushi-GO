import { COPY } from '../config.js'

export default function About({ ref }) {
  const { about } = COPY

  return (
    <section id="about" className="section" ref={ref}>
      <div className="about-inner">
        <div className="about-content">
          <span className="eyebrow" data-reveal>{about.eyebrow}</span>

          <div className="about-title-block" data-reveal>
            <span className="accent-bar" />
            <h2 className="about-title">
              {about.title.map((line) => (
                <span className="about-title-line" key={line}>{line}</span>
              ))}
            </h2>
          </div>

          <p className="about-body" data-reveal>{about.body}</p>
        </div>

        <div className="about-bleed" data-reveal aria-hidden="true">
          <img src="/images/hero-greenhouse.jpg" alt="" />
        </div>
      </div>
    </section>
  )
}

import { COPY } from '../config.js'

export default function Experiment({ ref }) {
  const { experiment } = COPY

  return (
    <section id="experiment" className="section" ref={ref}>
      <div className="exp-bleed" aria-hidden="true">
        <img src="/images/leaf.png" alt="" />
      </div>

      <div className="exp-inner">
        <span className="exp-badge" data-reveal>
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          {experiment.badge}
        </span>

        <div className="exp-copy">
          <span className="exp-date" data-reveal>{experiment.date}</span>
          <h2 className="exp-title" data-reveal>
            {experiment.title.map((line) => (
              <span className="exp-title-line" key={line}>{line}</span>
            ))}
          </h2>
          <p className="exp-body" data-reveal>{experiment.body}</p>

          <div className="exp-credit" data-reveal>
            {experiment.creditLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

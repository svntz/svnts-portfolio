import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { HEADLINE, PROCESS, WHAT, WHO, WHY } from '../data/about'
import { WORK, WORK_NOTE } from '../data/work'
import { visits } from '../visits'

const pad = (n) => String(n).padStart(2, '0')

// The About page. The blueprint and the 3D logomark stay fixed behind it
// (see LogoMark), and the text scrolls past in columns either side of the
// mark, so nothing ever sits on top of it on wide screens.
export function AboutSheet() {
  const headingRef = useRef(null)
  const [count, setCount] = useState(null)

  useEffect(() => {
    let open = true
    visits.then((n) => open && setCount(n))
    return () => {
      open = false
    }
  }, [])

  // Land screen reader and keyboard users at the start of the new content.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <article className="about" aria-labelledby="about-title">
      {/* ---- hero banner ---- */}
      <header className="about__hero">
        <div className="about__col about__col--left">
          <p className="sheet__tag">A-01 &middot; About the studio</p>
          <h2 id="about-title" className="about__title" ref={headingRef} tabIndex={-1}>
            {HEADLINE}
          </h2>
        </div>
        <div className="about__col about__col--right">
          <p className="about__lede">{WHO}</p>
          <p className="about__lede about__lede--soft">{WHAT}</p>
        </div>
        <p className="about__scroll" aria-hidden="true">
          Scroll
          <ChevronDown size={16} strokeWidth={1.75} />
        </p>
      </header>

      {/* ---- why clients choose us ---- */}
      <section className="about__section" aria-labelledby="why-title">
        <h3 id="why-title" className="about__heading about__heading--center">
          <span className="sheet__tag">A-02</span>
          Why clients choose SVNTS
        </h3>
        <ul className="why">
          {WHY.map((title) => (
            <li key={title} className="why__item">
              <h4 className="why__title">{title}</h4>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- work ---- */}
      <section className="about__section" aria-labelledby="work-title">
        <h3 id="work-title" className="about__heading">
          <span className="sheet__tag">A-03</span>
          What our people have worked on
          <span className="about__note">{WORK_NOTE}</span>
        </h3>
        <ul className="process">
          {WORK.map((w, i) => (
            <li key={w.title} className={`process__step ${i % 2 ? 'is-right' : 'is-left'}`} style={{ '--row': i + 1 }}>
              <div>
                <h4 className="process__title">{w.title}</h4>
                <p className="process__text">{w.text}</p>
                <p className="process__text work__credits">
                  {w.credits.map((c) => (
                    <a key={c.part} href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.part}: {c.name}
                      <span className="visually-hidden">, opens in a new tab</span>
                    </a>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- process ---- */}
      <section className="about__section" aria-labelledby="process-title">
        <h3 id="process-title" className="about__heading">
          <span className="sheet__tag">A-04</span>
          How a project runs
        </h3>
        <ol className="process">
          {PROCESS.map((p, i) => (
            <li
              key={p.title}
              className={`process__step ${i % 2 ? 'is-right' : 'is-left'}`}
              style={{ '--row': i + 1 }}
            >
              <span className="process__num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <div>
                <h4 className="process__title">{p.title}</h4>
                <p className="process__text">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="about__foot">
        <p>
          <a href="https://www.linkedin.com/company/svntsxyz/" target="_blank" rel="noopener noreferrer">
            Follow us on LinkedIn
            <span className="visually-hidden">, opens in a new tab</span>
          </a>
          {' · '}
          <a href="/about">Text version</a>
        </p>
        {count !== null && (
          <p className="about__visits">
            Visits since December 2026 <output>{String(count).padStart(6, '0')}</output>
          </p>
        )}
      </footer>
    </article>
  )
}

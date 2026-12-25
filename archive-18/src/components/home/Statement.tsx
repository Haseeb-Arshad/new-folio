import { Link } from '@tanstack/react-router'
import { Fragment, useRef } from 'react'
import { site } from '#/content/site'
import { fillTemplate } from '#/lib/age'
import { gsap, prefersReducedMotion, useGSAP } from '#/lib/gsap'
import { useSiteState } from '#/lib/site-state'
import { PrintImage } from '../PrintImage'

/** The statement exposes word by word as you scroll: pale sensitiser to blue. */
export function Statement() {
  const { age } = useSiteState()
  const ref = useRef<HTMLElement>(null)
  const words = fillTemplate(site.statement, age).split(' ')

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '.statement__word',
        { '--e': 0 },
        {
          '--e': 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: '.statement__text', start: 'top 85%', end: 'bottom 45%', scrub: 0.4 },
        },
      )
    },
    { scope: ref, dependencies: [age] },
  )

  return (
    <section ref={ref} className="statement" aria-labelledby="statement-title">
      <h2 id="statement-title" className="visually-hidden">
        About {site.firstName}
      </h2>
      <p className="statement__text">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="statement__word">{w}</span>{' '}
          </Fragment>
        ))}
      </p>
      <div className="statement__side">
        <figure className="statement__portrait">
          <PrintImage
            src={site.portrait.src}
            alt={site.portrait.alt}
            width={site.portrait.width}
            height={site.portrait.height}
            variant="b"
          />
          <figcaption className="pencil">{site.portrait.caption}</figcaption>
        </figure>
        <Link to="/about" className="text-link">
          More about me
        </Link>
      </div>
    </section>
  )
}

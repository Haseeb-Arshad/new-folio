import { createFileRoute, Link } from '@tanstack/react-router'
import { fullName, site } from '#/content/site'
import { fillTemplate } from '#/lib/age'
import { useSiteState } from '#/lib/site-state'
import { PrintImage } from '#/components/PrintImage'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: `About, ${fullName}` },
      { name: 'description', content: site.about.intro[0] },
      { property: 'og:title', content: `About, ${fullName}` },
      { property: 'og:description', content: site.about.intro[0] },
    ],
    links: [{ rel: 'canonical', href: `${site.url}/about` }],
  }),
  component: About,
})

function About() {
  const { age } = useSiteState()
  const { portrait, about } = site

  return (
    <article className="about" aria-labelledby="about-title">
      <h1 id="about-title" className="page-title">
        About
      </h1>

      <div className="about__grid">
        <figure className="about__portrait">
          <PrintImage
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            variant="b"
            eager
          />
          <figcaption className="pencil">{portrait.caption}</figcaption>
        </figure>
        <div className="about__bio">
          {about.intro.map((text, i) => (
            <p key={i}>{fillTemplate(text, age)}</p>
          ))}
        </div>
      </div>

      <section className="about__section" aria-labelledby="now-title">
        <h2 id="now-title" className="section-title">
          These days
        </h2>
        <dl className="now">
          {about.now.map((item) => (
            <div key={item.label} className="rule">
              <dt>{item.label.toLowerCase()}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about__section" aria-labelledby="questions-title">
        <h2 id="questions-title" className="section-title">
          Small wonders
        </h2>
        <div className="questions">
          {about.questions.map((item) => (
            <details key={item.q} className="question rule">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="about__section" aria-labelledby="loves-title">
        <h2 id="loves-title" className="section-title">
          Little loves
        </h2>
        <ul className="tools">
          {about.loves.map((thing) => (
            <li key={thing}>{thing}</li>
          ))}
        </ul>
      </section>

      <div className="about__cta">
        <p>The books, songs and films that stayed with me long after the ending.</p>
        <Link to="/collection" className="button button--solid">
          Open my collection
        </Link>
      </div>
    </article>
  )
}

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
      <div className="about__drift" aria-hidden="true">
        <span className="about__butterfly"><i /><i /></span>
        {Array.from({ length: 9 }, (_, i) => <span className={`about__petal about__petal--${i + 1}`} key={i} />)}
      </div>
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
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about__section" aria-labelledby="questions-title">
        <h2 id="questions-title" className="section-title">
          Questions I keep coming back to
        </h2>
        <div className="questions">
          {about.questions.map((item) => (
            <article key={item.q} className="wonder-card">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about__section" aria-labelledby="loves-title">
        <h2 id="loves-title" className="section-title">
          Little loves
        </h2>
        <ul className="tools about__loves">
          {about.loves.map((thing) => (
            <li key={thing}>{thing}</li>
          ))}
        </ul>
      </section>

      <div className="about__cta">
        <p>Browse the books, music, films and science in the collection.</p>
        <Link to="/collection" className="button button--solid">
          Open my collection
        </Link>
      </div>
    </article>
  )
}

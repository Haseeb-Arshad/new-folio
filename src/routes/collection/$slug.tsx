import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useRef, type CSSProperties } from 'react'
import { getItem, getNextItem, kindPlural, type Img } from '#/content/collection'
import { fullName, site } from '#/content/site'
import { prefersReducedMotion } from '#/lib/gsap'
import { markForMorph, PrintImage } from '#/components/PrintImage'

export const Route = createFileRoute('/collection/$slug')({
  loader: ({ params }) => {
    const item = getItem(params.slug)
    if (!item) throw notFound()
    return { item, next: getNextItem(item.slug) }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const { item } = loaderData
    const title = `${item.title}, ${fullName}`
    return {
      meta: [
        { title },
        { name: 'description', content: item.summary },
        { property: 'og:title', content: title },
        { property: 'og:description', content: item.summary },
        { property: 'og:url', content: `${site.url}/collection/${params.slug}` },
      ],
      links: [{ rel: 'canonical', href: `${site.url}/collection/${params.slug}` }],
    }
  },
  component: ItemPage,
})

function ItemPage() {
  const { item: p, next } = Route.useLoaderData()
  const group = kindPlural[p.kind].toLowerCase()

  return (
    <article className="case" key={p.slug} aria-labelledby="case-title">
      <header className="case__head">
        <Link to="/collection" search={{ k: group }} className="case__back text-link">
          More {group}
        </Link>
        <h1 id="case-title" className="case__title">
          {p.title}
        </h1>
        <p className="case__summary">{p.summary}</p>
        <dl className="case__meta">
          <div className="rule">
            <dt>by</dt>
            <dd>{p.by}</dd>
          </div>
          <div className="rule">
            <dt>year</dt>
            <dd>{p.year}</dd>
          </div>
          <div className="rule">
            <dt>kind</dt>
            <dd>{p.kind}</dd>
          </div>
          <div className="rule">
            <dt>best with</dt>
            <dd>{p.bestWith}</dd>
          </div>
        </dl>
      </header>

      <div className="case__cover">
        <Develop img={p.cover} eager morph />
      </div>

      <div className="case__body">
        {p.note.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>

      <div className="case__gallery">
        {p.gallery.map((img, i) => (
          <figure key={`${img.src}-${i}`} className={img.size === 'full' ? 'case__fig case__fig--full' : 'case__fig'}>
            <Develop img={img} />
            {img.caption && <figcaption className="pencil">{img.caption}</figcaption>}
          </figure>
        ))}
      </div>

      {next && (
        <nav className="case__next" aria-label="Next in the collection">
          <Link
            to="/collection/$slug"
            params={{ slug: next.slug }}
            className="case__next-link"
            data-cursor="Open"
            onClick={(e) => markForMorph(e.currentTarget.querySelector('.print'))}
          >
            <span className="case__next-label pencil">next print</span>
            <span className="case__next-title">{next.title}</span>
            <PrintImage
              src={next.cover.src}
              alt=""
              width={next.cover.width}
              height={next.cover.height}
              variant="c"
              reveal={false}
            />
          </Link>
        </nav>
      )}
    </article>
  )
}

/**
 * An image that starts as a cyanotype and is brushed into full colour the
 * first time it scrolls into view. The cover also receives the print that was
 * clicked on the previous page (a shared-element view transition).
 */
function Develop({ img, eager, morph }: { img: Img; eager?: boolean; morph?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Keep the morph name only while arriving, so leaving the page never
    // collides with another print that is about to morph.
    const release = morph
      ? window.setTimeout(() => {
          if (el.style.viewTransitionName === 'print-active') el.style.viewTransitionName = 'none'
        }, 1600)
      : 0
    if (prefersReducedMotion()) {
      el.dataset.developed = ''
      return () => window.clearTimeout(release)
    }
    let delay = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        delay = window.setTimeout(() => (el.dataset.developed = ''), morph ? 700 : 150)
      },
      { rootMargin: '0px 0px -18% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(delay)
      window.clearTimeout(release)
    }
  }, [morph])

  return (
    <div
      ref={ref}
      className="develop develop--brushed"
      data-morph={morph ? '' : undefined}
      style={
        {
          aspectRatio: `${img.width} / ${img.height}`,
          '--ratio': (img.width / img.height).toFixed(4),
          viewTransitionName: morph ? 'print-active' : undefined,
        } as CSSProperties
      }
    >
      <img
        className="develop__cyan"
        src={img.src}
        alt=""
        aria-hidden="true"
        width={img.width}
        height={img.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <img
        className="develop__color"
        src={img.src}
        alt={img.alt}
        width={img.width}
        height={img.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  )
}

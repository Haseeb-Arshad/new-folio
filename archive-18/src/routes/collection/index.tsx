import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { collection, kindPlural, usedKinds, type Kind } from '#/content/collection'
import { fullName, site } from '#/content/site'
import { gsap } from '#/lib/gsap'
import { numberToWords } from '#/lib/age'
import { markForMorph } from '#/components/PrintImage'

/** Filter values in the address bar: ?k=books, ?k=films… */
const param = (kind: Kind) => kindPlural[kind].toLowerCase()
const kindFromParam = (k: unknown) => usedKinds.find((kind) => param(kind) === k)

type CollectionSearch = { k?: string }

export const Route = createFileRoute('/collection/')({
  validateSearch: (search: Record<string, unknown>): CollectionSearch => {
    const kind = kindFromParam(search.k)
    return kind ? { k: param(kind) } : {}
  },
  head: () => ({
    meta: [
      { title: `Collection, ${fullName}` },
      {
        name: 'description',
        content: `The books, songs, films and small wonders ${site.firstName} keeps close, each one pressed like a flower.`,
      },
      { property: 'og:title', content: `Collection, ${fullName}` },
    ],
    links: [{ rel: 'canonical', href: `${site.url}/collection` }],
  }),
  component: CollectionIndex,
})

const years = collection.map((item) => item.year)
const span = `${Math.min(...years)} to ${Math.max(...years)}`
const filterActive = { exact: true, includeSearch: true } as const

function CollectionIndex() {
  const { k } = Route.useSearch()
  const kind = kindFromParam(k)
  const list = kind ? collection.filter((item) => item.kind === kind) : collection
  const [active, setActive] = useState<string | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const moveRef = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null)

  // The preview print trails the pointer a little, like it is being carried.
  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    moveRef.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' }),
    }
    return () => {
      moveRef.current = null
    }
  }, [])

  const onMove = (e: MouseEvent) => {
    const move = moveRef.current
    if (!move) return
    if (active === null) {
      gsap.set(previewRef.current, { x: e.clientX, y: e.clientY })
    }
    move.x(e.clientX)
    move.y(e.clientY)
  }

  const onOpen = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    const preview = previewRef.current
    const showingPreview = !!preview && preview.dataset.visible !== undefined && getComputedStyle(preview).display !== 'none'
    markForMorph(
      showingPreview
        ? preview.querySelector(`[data-slug="${slug}"]`)
        : e.currentTarget.querySelector('.index__thumb'),
    )
  }

  return (
    <section className="work" aria-labelledby="work-title">
      <div className="work__head">
        <h1 id="work-title" className="page-title">
          A scrapbook of small joys
        </h1>
        <p className="pencil">
          {numberToWords(collection.length)} things to come back to, {span}
        </p>
      </div>

      <nav className="filters" aria-label="Filter by kind">
        <Link to="/collection" search={{}} resetScroll={false} className="chip" activeOptions={filterActive}>
          Everything
        </Link>
        {usedKinds.map((kind) => (
          <Link
            key={kind}
            to="/collection"
            search={{ k: param(kind) }}
            resetScroll={false}
            className="chip"
            activeOptions={filterActive}
          >
            {kindPlural[kind]}
          </Link>
        ))}
      </nav>

      <ul className="index" onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
        {list.map((item) => (
          <li key={item.slug} className="rule">
            <Link
              to="/collection/$slug"
              params={{ slug: item.slug }}
              className="index__row"
              data-cursor="Open"
              onMouseEnter={() => setActive(item.slug)}
              onFocus={(e) => {
                // Keyboard focus has no pointer to follow; a mouse click keeps the preview.
                if (e.currentTarget.matches(':focus-visible')) setActive(null)
              }}
              onClick={(e) => onOpen(e, item.slug)}
            >
              <span className="index__thumb" aria-hidden="true">
                <img src={item.cover.src} alt="" width={item.cover.width} height={item.cover.height} loading="lazy" decoding="async" />
              </span>
              <span className="index__title">{item.title}</span>
              <span className="index__disc">{item.by}</span>
              <span className="index__year">{item.year}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div ref={previewRef} className="index__preview" aria-hidden="true" data-visible={active ? '' : undefined}>
        {collection.map((item) => (
          <div
            key={item.slug}
            className="index__preview-frame"
            data-slug={item.slug}
            data-active={active === item.slug ? '' : undefined}
          >
            <img className="is-cyan" src={item.cover.src} alt="" width={item.cover.width} height={item.cover.height} decoding="async" />
            <img className="is-color" src={item.cover.src} alt="" width={item.cover.width} height={item.cover.height} decoding="async" />
          </div>
        ))}
      </div>
    </section>
  )
}

import { Link } from '@tanstack/react-router'
import { useRef, type CSSProperties, type FocusEvent } from 'react'
import { collection } from '#/content/collection'
import { gsap, ScrollTrigger, useGSAP } from '#/lib/gsap'
import { markForMorph, PrintImage } from '../PrintImage'
import { useLenis } from '../SmoothScroll'

const TILTS = [-2.2, 1.6, -0.8, 2.4, -1.8, 1]
const VARIANTS = ['a', 'b', 'c'] as const

/**
 * Selected work, hung on a line to dry. On wide screens the section pins and
 * vertical scrolling slides the line sideways; the prints swing with the speed.
 * On small screens it is a plain horizontal swipe.
 */
export function Clothesline() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const lenis = useLenis()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const t = track.current
        if (!t) return
        const items = gsap.utils.toArray<HTMLElement>('.line__item', t)
        const swing = items.map((item) => gsap.quickTo(item, 'rotation', { duration: 1.4, ease: 'elastic.out(1, 0.28)' }))
        const distance = () => Math.max(0, t.scrollWidth - document.documentElement.clientWidth)
        let settle: gsap.core.Tween | null = null

        const tween = gsap.to(t, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const v = gsap.utils.clamp(-14, 14, self.getVelocity() / -150)
              swing.forEach((fn, i) => fn(v * (0.75 + ((i * 7) % 5) * 0.09)))
              settle?.kill()
              settle = gsap.delayedCall(0.12, () => swing.forEach((fn) => fn(0)))
            },
          },
        })
        trigger.current = tween.scrollTrigger ?? null
        return () => {
          settle?.kill()
          trigger.current = null
        }
      })
    },
    { scope: section },
  )

  // Keyboard users: bring a focused print into view on the pinned line.
  const onFocus = (e: FocusEvent<HTMLUListElement>) => {
    const st = trigger.current
    const t = track.current
    const target = e.target as HTMLElement
    const item = target.closest<HTMLElement>('.line__item')
    // Mouse clicks focus links too; only keyboard focus should move the line.
    if (!st || !t || !item || !target.matches(':focus-visible')) return
    const distance = t.scrollWidth - document.documentElement.clientWidth
    const progress = gsap.utils.clamp(0, 1, (item.offsetLeft - window.innerWidth * 0.15) / distance)
    const y = st.start + (st.end - st.start) * progress
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
    else window.scrollTo(0, y)
  }

  return (
    <section ref={section} className="line" aria-labelledby="work-title">
      <div className="line__head">
        <h2 id="work-title" className="section-title">
          Things I love
        </h2>
        <p className="pencil line__aside">pinned up like little memories</p>
        <Link to="/collection" className="text-link line__all-link">
          The whole collection ({collection.length})
        </Link>
      </div>
      <div className="line__viewport">
        <ul ref={track} className="line__track" onFocus={onFocus}>
          {collection.map((p, i) => (
            <li
              key={p.slug}
              className="line__item"
              style={{ '--tilt': `${TILTS[i % TILTS.length]}deg`, '--ratio': (p.cover.width / p.cover.height).toFixed(4) } as CSSProperties}
            >
              <span className="line__peg" aria-hidden="true" />
              <Link
                to="/collection/$slug"
                params={{ slug: p.slug }}
                className="line__link"
                data-cursor="Open"
                onClick={(e) => markForMorph(e.currentTarget.querySelector('.print'))}
              >
                <PrintImage
                  src={p.cover.src}
                  alt={p.cover.alt}
                  width={p.cover.width}
                  height={p.cover.height}
                  variant={VARIANTS[i % VARIANTS.length]}
                />
                <span className="line__title">{p.title}</span>
                <span className="line__meta pencil">
                  {p.kind.toLowerCase()}, {p.year}
                </span>
              </Link>
            </li>
          ))}
          <li className="line__item line__item--end">
            <Link to="/collection" className="line__more">
              <span className="line__more-title">See the whole collection</span>
              <span className="pencil">books, music, films and science</span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}

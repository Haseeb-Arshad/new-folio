import { useEffect, useRef, type CSSProperties } from 'react'
import { fullName, site } from '#/content/site'
import { gsap, hasFinePointer, prefersReducedMotion } from '#/lib/gsap'
import { useSiteState } from '#/lib/site-state'
import { Photogram } from '../Photogram'
import { Petals } from './Petals'

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="hero__char" aria-hidden="true">
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const { age } = useSiteState()
  const rootRef = useRef<HTMLElement>(null)
  const printRef = useRef<HTMLDivElement>(null)

  // The pointer is the sun: a glow follows it and nearby letters soften and swell.
  useEffect(() => {
    const el = printRef.current
    if (!el || !hasFinePointer() || prefersReducedMotion()) return
    const chars = Array.from(el.querySelectorAll<HTMLElement>('.hero__char'))
    const shapes = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]')).map((node) => ({
      node,
      depth: Number(node.dataset.depth),
      x: gsap.quickTo(node, 'x', { duration: 1.1, ease: 'elastic.out(1, 0.45)' }),
      y: gsap.quickTo(node, 'y', { duration: 1.1, ease: 'elastic.out(1, 0.45)' }),
      r: gsap.quickTo(node, 'rotation', { duration: 1.4, ease: 'elastic.out(1, 0.35)' }),
      box: null as DOMRect | null,
    }))
    let rects: DOMRect[] = []
    let raf = 0
    let px = 0
    let py = 0

    const measure = () => {
      rects = chars.map((c) => c.getBoundingClientRect())
      shapes.forEach((s) => {
        // Measure without the current push, so the flower always knows its home.
        const b = s.node.getBoundingClientRect()
        const gx = Number(gsap.getProperty(s.node, 'x')) || 0
        const gy = Number(gsap.getProperty(s.node, 'y')) || 0
        s.box = new DOMRect(b.left - gx, b.top - gy, b.width, b.height)
      })
    }
    const update = () => {
      raf = 0
      const box = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${px - box.left}px`)
      el.style.setProperty('--my', `${py - box.top}px`)
      const reach = Math.max(240, box.width * 0.2)
      chars.forEach((c, i) => {
        const b = rects[i]
        if (!b) return
        const d = Math.hypot(px - (b.left + b.width / 2), py - (b.top + b.height / 2))
        const t = Math.max(0, 1 - d / reach)
        c.style.setProperty('--heat', (t * t * (3 - 2 * t)).toFixed(3))
      })
      const nx = (px - box.left) / box.width - 0.5
      const ny = (py - box.top) / box.height - 0.5
      shapes.forEach((s) => {
        const b = s.box
        let x = nx * s.depth
        let y = ny * s.depth
        let r = 0
        if (b) {
          // Flowers lean and slide away from the pointer, then spring back.
          const cx = b.left + b.width / 2
          const cy = b.top + b.height / 2
          const dx = cx - px
          const dy = cy - py
          const d = Math.hypot(dx, dy)
          const reach = Math.max(180, b.width * 0.9)
          if (d < reach) {
            const t = 1 - d / reach
            const push = t * t * 70
            x += (dx / (d || 1)) * push
            y += (dy / (d || 1)) * push
            r = (dx > 0 ? 1 : -1) * t * 22
          }
        }
        s.x(x)
        s.y(y)
        s.r(r)
      })
    }
    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onEnter = (e: PointerEvent) => {
      measure()
      el.dataset.sun = ''
      onMove(e)
    }
    const onLeave = () => {
      delete el.dataset.sun
      chars.forEach((c) => c.style.setProperty('--heat', '0'))
      shapes.forEach((s) => {
        s.x(0)
        s.y(0)
        s.r(0)
      })
    }
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  // The print develops: brushed on (first visit), then letters come out of the blur.
  useEffect(() => {
    const el = rootRef.current
    if (!ready || !el) return
    if (prefersReducedMotion()) {
      el.dataset.revealed = ''
      return
    }
    const first = document.documentElement.dataset.intro === 'play'
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    if (first) {
      tl.fromTo(printRef.current, { '--wipe': '100%' }, { '--wipe': '0%', duration: 1.2, ease: 'power2.inOut' })
    }
    tl.fromTo(
      el.querySelectorAll('.hero__char'),
      { opacity: 0, filter: 'blur(22px)', yPercent: 6 },
      { opacity: 1, filter: 'blur(0px)', yPercent: 0, duration: 1.3, stagger: 0.07, clearProps: 'filter,transform,opacity' },
      first ? '-=0.55' : 0,
    )
      .fromTo(
        el.querySelectorAll('.hero__fade'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, clearProps: 'all' },
        '-=0.9',
      )
      .fromTo(
        el.querySelectorAll('.hero__shape'),
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 1.6, stagger: 0.15, clearProps: 'opacity,scale' },
        '<-0.4',
      )
    // The tweens above have already written their start states inline, so the
    // CSS pre-reveal state can go now without a flash, and cleared props
    // never fall back to hidden.
    el.dataset.revealed = ''
    return () => {
      tl.kill()
    }
  }, [ready])

  return (
    <section ref={rootRef} className="hero" aria-labelledby="hero-title">
      <div ref={printRef} className="hero__print">
        <div className="hero__shapes" aria-hidden="true">
          <span className="hero__shape hero__shape--fern" data-depth="-26">
            <span className="hero__sway">
              <Photogram shape="fern" />
            </span>
          </span>
          <span className="hero__shape hero__shape--daisy" data-depth="18">
            <span className="hero__sway">
              <Photogram shape="daisy" />
            </span>
          </span>
          <span className="hero__shape hero__shape--sprig" data-depth="-12">
            <span className="hero__sway">
              <Photogram shape="sprig" />
            </span>
          </span>
          <span className="hero__shape hero__shape--bud" data-depth="22">
            <span className="hero__sway">
              <Photogram shape="daisy" />
            </span>
          </span>
          <span className="hero__shape hero__shape--leaf" data-depth="-16">
            <span className="hero__sway">
              <Photogram shape="leaf" />
            </span>
          </span>
          <Petals />
        </div>
        <h1
          id="hero-title"
          className="hero__name"
          aria-label={fullName}
          style={{ '--chars': Math.max(site.firstName.length, site.lastName.length + 1) } as CSSProperties}
        >
          <span className="hero__line">
            <Letters text={site.firstName} />
          </span>
          <span className="hero__line hero__line--indent">
            <Letters text={site.lastName} />
          </span>
        </h1>
        <p className="hero__tagline hero__fade">{site.tagline}</p>
      </div>
      <div className="hero__notes">
        <p className="pencil hero__fade">a little world of lovely things</p>
        <p className="pencil hero__fade">pressed in petals and light, edition {age}</p>
      </div>
    </section>
  )
}

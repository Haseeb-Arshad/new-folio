import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { site } from '#/content/site'
import { prefersReducedMotion } from '#/lib/gsap'
import { currentPalette } from '#/lib/palettes'
import { shapeByKey, type ShapeKey } from '#/lib/shapes'
import { useSiteState } from '#/lib/site-state'

export function BirthdayBanner() {
  const { age, birthday } = useSiteState()
  if (!birthday) return null
  return (
    <div className="bday" role="status">
      <p>
        It’s {site.firstName}’s birthday today. Edition {age} is out.{' '}
        <Link to="/birthday" className="bday__link">
          {site.firstName}, there’s a letter for you
        </Link>
      </p>
    </div>
  )
}

const FALLING: ShapeKey[] = ['star', 'daisy', 'heart', 'moon', 'leaf', 'star']


/** Sun-print shapes drifting down over the hero, once, on her birthday. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || prefersReducedMotion()) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    const pal = currentPalette()
    const inks = [pal.paper, pal.sensitizer, pal.mist]
    const paths = Object.fromEntries(FALLING.map((k) => [k, new Path2D(shapeByKey[k].d)]))
    const W = () => canvas.width / dpr
    const H = () => canvas.height / dpr
    const bits = Array.from({ length: 70 }, (_, i) => ({
      key: FALLING[i % FALLING.length],
      ink: inks[i % inks.length],
      x: Math.random() * W(),
      y: -40 - Math.random() * H() * 0.9,
      vy: 1.1 + Math.random() * 2.2,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.04,
      size: 14 + Math.random() * 22,
    }))

    let raf = 0
    const start = performance.now()
    let last = start
    const frame = (now: number) => {
      const elapsed = (now - start) / 1000
      // Movement is scaled by real time, so slow devices see the same fall.
      const step = Math.min(4, (now - last) / (1000 / 60))
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W(), H())
      ctx.globalAlpha = Math.max(0, Math.min(1, (7 - elapsed) / 1.5))
      let alive = 0
      for (const b of bits) {
        b.y += b.vy * step
        b.sway += 0.02 * step
        b.rot += b.vr * step
        const x = b.x + Math.sin(b.sway) * 18
        if (b.y < H() + 40) alive++
        ctx.save()
        ctx.translate(x, b.y)
        ctx.rotate(b.rot)
        ctx.scale(b.size / 100, b.size / 100)
        ctx.translate(-50, -50)
        ctx.fillStyle = b.ink
        ctx.fill(paths[b.key])
        ctx.restore()
      }
      if (alive && elapsed < 8.5) raf = requestAnimationFrame(frame)
      else ctx.clearRect(0, 0, W(), H())
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="confetti" aria-hidden="true" />
}

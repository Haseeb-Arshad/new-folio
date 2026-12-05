import { useEffect, useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from '#/lib/gsap'

type Petal = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  spin: number
  angle: number
  flip: number
  flipSpeed: number
  sway: number
  alpha: number
}

/**
 * Cherry-blossom petals drifting down over the hero. The pointer is a breeze:
 * petals near it are pushed away and carried along with its movement.
 */
export function Petals() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const host = canvas?.parentElement
    if (!canvas || !ctx || !host || prefersReducedMotion()) return
    // The canvas sits under the text; the breeze is felt anywhere on the print.
    const zone = host.closest<HTMLElement>('.hero__print') ?? host

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const resize = () => {
      w = host.clientWidth
      h = host.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let colour = getComputedStyle(host).getPropertyValue('--print-fg').trim() || '#fff'
    const recolour = () => {
      colour = getComputedStyle(host).getPropertyValue('--print-fg').trim() || '#fff'
    }
    window.addEventListener('appearancechange', recolour)

    const count = w < 600 ? 14 : 28
    const spawn = (anywhere: boolean): Petal => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -20 - Math.random() * 60,
      vx: 0,
      vy: 0,
      size: 7 + Math.random() * 9,
      spin: (Math.random() - 0.5) * 0.02,
      angle: Math.random() * Math.PI * 2,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 0.015 + Math.random() * 0.03,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    })
    const petals = Array.from({ length: count }, () => spawn(true))

    // The breeze: pointer position and how fast it is moving.
    const wind = { x: -9999, y: -9999, vx: 0, vy: 0 }
    const fine = hasFinePointer()
    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top
      if (wind.x > -9000) {
        wind.vx = x - wind.x
        wind.vy = y - wind.y
      }
      wind.x = x
      wind.y = y
    }
    const onLeave = () => {
      wind.x = wind.y = -9999
    }
    if (fine) {
      zone.addEventListener('pointermove', onMove)
      zone.addEventListener('pointerleave', onLeave)
    }

    // A petal: two soft curves meeting at a little notch.
    const drawPetal = (p: Petal) => {
      const s = p.size
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle)
      ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.flip))), 1)
      ctx.globalAlpha = p.alpha
      ctx.beginPath()
      ctx.moveTo(0, s)
      ctx.bezierCurveTo(s * 0.95, s * 0.45, s * 0.75, -s * 0.85, s * 0.18, -s * 0.95)
      ctx.lineTo(0, -s * 0.7)
      ctx.lineTo(-s * 0.18, -s * 0.95)
      ctx.bezierCurveTo(-s * 0.75, -s * 0.85, -s * 0.95, s * 0.45, 0, s)
      ctx.fill()
      ctx.restore()
    }

    let raf = 0
    let last = performance.now()
    let visible = true
    const frame = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = colour
      for (const p of petals) {
        p.sway += 0.02 * dt
        // Gravity, a lazy side-to-side drift, and air resistance.
        p.vy += (0.55 + p.size * 0.02 - p.vy) * 0.04 * dt
        p.vx += (Math.sin(p.sway) * 0.45 - p.vx) * 0.03 * dt
        const dx = p.x - wind.x
        const dy = p.y - wind.y
        const d = Math.hypot(dx, dy)
        if (d < 150) {
          const push = (1 - d / 150) * 0.9 * dt
          p.vx += (dx / (d || 1)) * push + wind.vx * 0.04 * (1 - d / 150)
          p.vy += (dy / (d || 1)) * push + wind.vy * 0.04 * (1 - d / 150)
          p.spin += (Math.random() - 0.5) * 0.01
        }
        p.vx = Math.max(-9, Math.min(9, p.vx))
        p.vy = Math.max(-9, Math.min(9, p.vy))
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.angle += p.spin * dt
        p.spin *= 0.995
        p.flip += p.flipSpeed * dt
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) Object.assign(p, spawn(false))
        drawPetal(p)
      }
      wind.vx *= 0.85
      wind.vy *= 0.85
      if (visible) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(host)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('appearancechange', recolour)
      zone.removeEventListener('pointermove', onMove)
      zone.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="petals" aria-hidden="true" />
}

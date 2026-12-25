import { useEffect, useRef } from 'react'
import { createDaylight } from '#/lib/daylight'
import { prefersReducedMotion } from '#/lib/motion'
import { scene } from '#/lib/scene'
import { sky } from '#/lib/sky'
import { createStarfield, type Hand } from '#/lib/starfield'

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Everything behind the words: sunlight by day, stars and slow snow by night. */
export function Backdrop() {
  const lightRef = useRef<HTMLCanvasElement>(null)
  const nightRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const lightCanvas = lightRef.current!
    const light = createDaylight(lightCanvas)
    const field = createStarfield(nightRef.current!)
    const still = prefersReducedMotion()
    const started = performance.now()

    let day = document.documentElement.dataset.sky === 'day' ? 1 : 0
    let sweep = still ? 1 : 0
    let open = still ? 1 : 0
    let spin = 0.5
    let fall = 400
    let wind = 0
    let amount = 0
    let pace = 1
    let words: [number, number, number, number] = [0, 0, -999, -999]
    const hand: Hand = { x: 0, y: 0, here: false, slowX: 0, slowY: 0, slowOn: 0 }
    let last = started
    let lastLight = 0
    let count = 0
    let raf = 0

    const render = (now: number, forced = false) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      const time = (now - started) / 1000
      const wantsDay = sky.get() === 'day'
      /** Moves a value towards another, the same at any frame rate. */
      const follow = (value: number, to: number, speed: number) => (still ? to : to + (value - to) * Math.exp(-speed * dt))
      const slide = (value: number, to: number, seconds: number) =>
        still ? to : value < to ? Math.min(to, value + dt / seconds) : Math.max(to, value - dt / seconds)

      if (scene.reopen) {
        scene.reopen = false
        if (!still) {
          if (wantsDay) sweep = 0
          else open = 0
        }
      }
      day = slide(day, wantsDay ? 1 : 0, 1.6)
      sweep = wantsDay ? slide(sweep, 1, 3.4) : day === 0 ? 0 : sweep
      if (!wantsDay) open = slide(open, 1, 3.8)
      else if (day === 1) open = still ? 1 : 0

      scene.push *= Math.exp(-1.1 * dt)
      if (!still) spin += (0.012 + scene.push) * dt
      pace = follow(pace, wantsDay ? 0.3 : 1, 0.9)
      amount = follow(amount, wantsDay ? 0.2 : 0.6, 0.5)
      if (!still) {
        fall += dt * pace
        wind += dt * (Math.sin(time * 0.07) * 6 + Math.sin(time * 0.19 + 2) * 4)
        hand.slowX = follow(hand.slowX, hand.x, 2.4)
        hand.slowY = follow(hand.slowY, hand.y, 2.4)
        hand.slowOn = follow(hand.slowOn, hand.here ? 1 : 0, 1.6)
      }

      if (count++ % 12 === 0 || forced) {
        const box = scene.words?.getBoundingClientRect()
        words = box
          ? [box.x + box.width / 2 - innerWidth / 2, innerHeight / 2 - (box.y + box.height / 2), box.width / 2, box.height / 2]
          : [0, 0, -999, -999]
      }

      lightCanvas.style.opacity = String(smooth(day))
      // Leaves barely move, so the light needs fewer frames than the snow.
      if (light && day > 0 && (forced || sweep < 1 || now - lastLight > 32)) {
        lastLight = now
        const sun = sky.sun()
        const s = smooth(sweep)
        // The Sun comes up into place each time, so the light warms and then clears.
        light.draw({ time, alt: 3 + (sun.alt - 3) * s, az: sun.az + (1 - s) * -34, intro: Math.min(1, s * 1.8) })
      }
      field?.draw({ time: still ? 8 : time, spin, open, night: 1 - smooth(day), fall, wind, amount, dt: still ? 0 : dt, hand, words })
    }

    const resize = () => {
      light?.resize()
      field?.resize()
      render(performance.now(), true)
    }
    resize()
    window.addEventListener('resize', resize)

    const onPointer = (e: PointerEvent) => {
      hand.x = e.clientX - innerWidth / 2
      hand.y = innerHeight / 2 - e.clientY
      if (!hand.here && hand.slowOn < 0.05) {
        hand.slowX = hand.x
        hand.slowY = hand.y
      }
      hand.here = true
    }
    const onLeave = (e: PointerEvent) => {
      // A finger is gone once it lifts; a mouse only when it leaves the window.
      if (e.type === 'pointerout' ? e.relatedTarget === null : e.pointerType !== 'mouse') hand.here = false
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    for (const type of ['pointerup', 'pointercancel', 'pointerout'] as const) window.addEventListener(type, onLeave)

    const loop = (now: number) => {
      render(now)
      raf = requestAnimationFrame(loop)
    }
    // With reduced motion the sky is a still picture, redrawn only when something changes.
    const poll = still ? window.setInterval(() => render(performance.now(), true), 400) : 0
    if (!still) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(poll)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      for (const type of ['pointerup', 'pointercancel', 'pointerout'] as const) window.removeEventListener(type, onLeave)
    }
  }, [])

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={lightRef} />
      <canvas ref={nightRef} />
    </div>
  )
}

/** One shooting star, from a point on the screen. */
export function shootingStar(x: number, y: number) {
  const host = document.querySelector('.backdrop')
  if (!host || prefersReducedMotion() || sky.get() === 'day') return
  const star = document.createElement('i')
  star.className = 'shooting'
  const angle = 152 + Math.random() * 16
  const reach = 260 + Math.random() * 220
  star.style.left = `${x}px`
  star.style.top = `${y}px`
  host.append(star)
  const at = (distance: number, length: number) => `rotate(${angle}deg) translateX(${distance}px) scaleX(${length})`
  star
    .animate(
      [
        { transform: at(0, 0.1), opacity: 0 },
        { transform: at(reach * 0.35, 1), opacity: 1, offset: 0.3 },
        { transform: at(reach, 0.4), opacity: 0 },
      ],
      { duration: 900, easing: 'cubic-bezier(.2,.6,.3,1)' },
    )
    .finished.finally(() => star.remove())
}

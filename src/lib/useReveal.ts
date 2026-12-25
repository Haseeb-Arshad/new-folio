import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from './motion'

/**
 * Brings the letters inside an element into focus once, spreading outwards
 * like light. Each `.c` gets a delay from its distance to the middle; the rest
 * is a CSS transition.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, wait = 0) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const play = () => {
      if (!live) return
      const parts = [...el.querySelectorAll<HTMLElement>('.c')]
      const boxes = parts.map((part) => part.getBoundingClientRect())
      const whole = el.getBoundingClientRect()
      const x = whole.x + whole.width * 0.42
      const y = whole.y + whole.height * 0.4
      const calm = prefersReducedMotion()
      parts.forEach((part, i) => {
        const b = boxes[i]
        const distance = Math.hypot(b.x + b.width / 2 - x, (b.y + b.height / 2 - y) * 1.7)
        part.style.setProperty('--d', calm ? '0s' : `${(wait + distance / 430 + Math.random() * 0.22).toFixed(3)}s`)
      })
      el.classList.add('on')
    }
    // Letters are measured, so wait for the font, but never for long.
    void Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1200))]).then(() => requestAnimationFrame(play))
    return () => {
      live = false
    }
  }, [ref, wait])
}

import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '#/lib/gsap'
import { useSiteState } from '#/lib/site-state'

/**
 * First visit only: the screen "exposes" while a counter runs up to her age,
 * then the sheet is brushed away to reveal the hero. Any key or click skips it.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const { age } = useSiteState()

  useEffect(() => {
    const el = ref.current
    const root = document.documentElement
    if (!el || root.dataset.intro !== 'play' || prefersReducedMotion()) {
      if (root.dataset.intro === 'play') root.dataset.intro = 'done'
      onDone()
      return
    }

    let started = false
    const start = () => {
      if (started) return
      started = true
      onDone()
    }
    const counter = { v: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem('intro-seen', '1')
        } catch {
          /* private mode */
        }
        root.dataset.intro = 'done'
      },
    })
    tl.to(counter, {
      v: age,
      duration: 1.6,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(2, '0')
      },
    })
      .fromTo(el.querySelector('.intro__bar'), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
      .add(start, '+=0.15')
      .to(el, { '--wipe': '0%', duration: 1.1, ease: 'power2.inOut' }, '<')

    const skip = () => tl.progress(1)
    window.addEventListener('keydown', skip, { once: true })
    el.addEventListener('pointerdown', skip, { once: true })
    return () => {
      tl.kill()
      window.removeEventListener('keydown', skip)
      el.removeEventListener('pointerdown', skip)
    }
    // onDone is stable enough for a one-shot intro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro__inner">
        <p className="intro__label pencil">exposing edition</p>
        <p className="intro__count">
          <span ref={countRef}>00</span>
        </p>
        <span className="intro__bar" />
      </div>
    </div>
  )
}

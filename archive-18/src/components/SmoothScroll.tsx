import Lenis from 'lenis'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { gsap, ScrollTrigger, prefersReducedMotion } from '#/lib/gsap'

const LenisContext = createContext<Lenis | null>(null)

export function useLenis() {
  return useContext(LenisContext)
}

/** Scrolls smoothly to an element or position, with or without Lenis. */
export function scrollToTarget(lenis: Lenis | null, target: string | number | HTMLElement, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 })
    return
  }
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  const top = typeof el === 'number' ? el : el ? el.getBoundingClientRect().top + window.scrollY + offset : 0
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (prefersReducedMotion()) return
    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    // Stop any glide before the router moves the page, then re-measure.
    const offBefore = router.subscribe('onBeforeNavigate', () => {
      if (lenis) lenis.scrollTo(lenis.animatedScroll, { immediate: true, force: true })
    })
    const offResolved = router.subscribe('onResolved', () => {
      lenis?.resize()
      requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    return () => {
      offBefore()
      offResolved()
    }
  }, [router, lenis])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}

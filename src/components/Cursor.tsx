import { useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { gsap, hasFinePointer } from '#/lib/gsap'

/**
 * A small label that follows the pointer over elements with data-cursor,
 * e.g. <a data-cursor="Open">. The native cursor stays everywhere else.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const current = useRef<string | null>(null)
  const [label, setLabel] = useState<string | null>(null)
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  useEffect(() => {
    const el = ref.current
    if (!el || !hasFinePointer()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      el.dataset.visible = ''
      xTo(e.clientX)
      yTo(e.clientY)
      const target = (e.target as Element | null)?.closest?.('[data-cursor]')
      const next = target?.getAttribute('data-cursor') || null
      if (next !== current.current) {
        current.current = next
        setLabel(next)
      }
    }
    const onLeave = () => {
      delete el.dataset.visible
      current.current = null
      setLabel(null)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // A new page has new things under the pointer: drop the old label until it moves.
  useEffect(() => {
    current.current = null
    setLabel(null)
  }, [pathname])

  return (
    <div ref={ref} className="cursor" data-active={label ? '' : undefined} aria-hidden="true">
      <span className="cursor__halo" />
      <span className="cursor__label">{label}</span>
    </div>
  )
}

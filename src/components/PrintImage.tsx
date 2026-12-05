import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'

type Props = {
  src: string
  alt: string
  width: number
  height: number
  /** Which brushed-emulsion edge to use. */
  variant?: 'a' | 'b' | 'c'
  className?: string
  eager?: boolean
  /** Let the cursor (or the middle of the screen on touch) reveal true colour. */
  reveal?: boolean
  style?: CSSProperties
}

/**
 * An image shown as a cyanotype print with hand-brushed edges.
 * The pointer acts as the sun: a soft circle of light reveals the true colour.
 */
export function PrintImage({ src, alt, width, height, variant = 'a', className = '', eager, reveal = true, style }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !reveal || window.matchMedia('(hover: hover)').matches) return
    // Touch screens: the print develops to colour while it sits mid-screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.dataset.lit = ''
        else delete el.dataset.lit
      },
      { rootMargin: '-38% 0px -38% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reveal])

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--lx', `${e.clientX - r.left}px`)
    el.style.setProperty('--ly', `${e.clientY - r.top}px`)
  }

  return (
    <div
      ref={ref}
      className={`print print--${variant} ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, '--ratio': (width / height).toFixed(4), ...style } as CSSProperties}
      onPointerMove={reveal ? onPointer : undefined}
      onPointerEnter={reveal ? onPointer : undefined}
    >
      <img
        className="print__cyan"
        src={src}
        alt={reveal ? '' : alt}
        aria-hidden={reveal || undefined}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
      {reveal && (
        <img
          className="print__color"
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      )}
    </div>
  )
}

/**
 * Gives one element the shared `print-active` view-transition name so it can
 * morph into the cover of the project page we are about to open.
 */
export function markForMorph(el: Element | null) {
  document.querySelectorAll<HTMLElement>('[data-morph]').forEach((node) => {
    node.style.viewTransitionName = 'none'
  })
  if (el instanceof HTMLElement) {
    el.dataset.morph = ''
    el.style.viewTransitionName = 'print-active'
  }
}

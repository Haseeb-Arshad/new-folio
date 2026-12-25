import { useRef } from 'react'
import { setNight, useAppearance, withReveal } from '#/lib/appearance'

/** Night mode: paper and ink swap places, like a darkroom negative. */
export function ThemeToggle() {
  const { night } = useAppearance()
  const ref = useRef<HTMLButtonElement>(null)

  return (
    <button
      ref={ref}
      type="button"
      className="theme-toggle"
      aria-pressed={night}
      onClick={() => withReveal(ref.current, () => setNight(!night))}
    >
      <span className="theme-toggle__dot" aria-hidden="true" />
      <span className="theme-toggle__label">Night</span>
    </button>
  )
}

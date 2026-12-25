import { useRef } from 'react'
import { nextPalette, setPalette, useAppearance, withReveal } from '#/lib/appearance'
import { palettes } from '#/lib/palettes'

const FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'] as const

/**
 * A small glassy cube turning slowly in the corner. Each face is one of the
 * palettes; clicking it paints the whole site in the next one.
 */
export function PaletteCube() {
  const { palette } = useAppearance()
  const ref = useRef<HTMLButtonElement>(null)
  const next = nextPalette()

  return (
    <button
      ref={ref}
      type="button"
      className="cube"
      aria-label={`Colours: ${palette.label}. Switch to ${next.label}`}
      title={`Switch to ${next.label}`}
      onClick={() => withReveal(ref.current, () => setPalette(nextPalette().id))}
    >
      <span className="cube__stage" aria-hidden="true">
        <span className="cube__spin">
          {FACES.map((face, i) => {
            const p = palettes[i % palettes.length]
            const q = palettes[(i + 1) % palettes.length]
            return (
              <span
                key={face}
                className={`cube__face cube__face--${face}`}
                style={{ background: `linear-gradient(135deg, ${p.mist}, ${p.ink} 55%, ${q.sensitizer})` }}
              />
            )
          })}
        </span>
      </span>
    </button>
  )
}

/** The same choice, spelled out: one labelled swatch per palette. */
export function PaletteSwatches() {
  const { palette } = useAppearance()
  return (
    <div className="swatches" role="radiogroup" aria-label="Colours">
      {palettes.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={palette.id === p.id}
          className="swatch"
          onClick={(e) => {
            const el = e.currentTarget
            withReveal(el, () => setPalette(p.id))
          }}
        >
          <span className="swatch__dot" style={{ background: `linear-gradient(135deg, ${p.mist}, ${p.ink})` }} aria-hidden="true" />
          {p.label}
        </button>
      ))}
    </div>
  )
}

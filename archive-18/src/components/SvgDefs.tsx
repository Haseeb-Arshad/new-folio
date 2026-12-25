import { palettes, toneTables } from '#/lib/palettes'

/**
 * Shared SVG filters.
 * - tone-<palette>: maps an image's light to that palette's ink → paper.
 * - tone-<palette>-negative: the same, reversed, for the night theme.
 */
export function SvgDefs() {
  const luminance = '0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'
  return (
    <svg className="svg-defs" aria-hidden="true" focusable="false" width="0" height="0">
      {palettes.flatMap((p) =>
        [false, true].map((negative) => {
          const [r, g, b] = toneTables(p, negative)
          return (
            <filter key={`${p.id}-${negative}`} id={`tone-${p.id}${negative ? '-negative' : ''}`} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={luminance} />
              <feComponentTransfer>
                <feFuncR type="table" tableValues={r} />
                <feFuncG type="table" tableValues={g} />
                <feFuncB type="table" tableValues={b} />
              </feComponentTransfer>
            </filter>
          )
        }),
      )}
      <filter id="photogram" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="0.5" />
      </filter>
    </svg>
  )
}

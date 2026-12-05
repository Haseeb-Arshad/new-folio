/**
 * The colour palettes. A sun print doesn't have to be blue: anthotypes are
 * sun prints made from crushed petals and berries, and they come out rose,
 * lilac or apricot. Each palette is one "emulsion".
 *
 * The CSS values live in src/styles/tokens.css ([data-palette='…'] blocks);
 * these hex values drive the image filters, the sun-print maker, the confetti
 * and the browser's theme colour, so keep the two in step.
 */
export type Palette = {
  id: 'rose' | 'lilac' | 'apricot' | 'cyan'
  label: string
  /** The print colour (hero sheet, buttons, accents). */
  ink: string
  /** Body text on paper, and the darkest tone in images. */
  deep: string
  /** The paper. */
  paper: string
  /** Quiet text on the print. */
  mist: string
  /** Unexposed emulsion: the pale tone before the sun gets to it. */
  sensitizer: string
  /** The background of the night theme. */
  night: string
}

export const palettes: Palette[] = [
  { id: 'rose', label: 'Rose', ink: '#b84f74', deep: '#4f1d38', paper: '#fdf4f5', mist: '#f8d6e1', sensitizer: '#f4cdb0', night: '#2a1020' },
  { id: 'lilac', label: 'Lilac', ink: '#6f58a8', deep: '#2d2250', paper: '#f8f5fc', mist: '#ddd3f4', sensitizer: '#efd9b2', night: '#18122c' },
  { id: 'apricot', label: 'Apricot', ink: '#b35a3d', deep: '#4b2216', paper: '#fff6ef', mist: '#f9d8c6', sensitizer: '#f3e0a8', night: '#28130c' },
  { id: 'cyan', label: 'Cyanotype', ink: '#1a3c8f', deep: '#0f2766', paper: '#f3f5f2', mist: '#c9d4ee', sensitizer: '#d4d99a', night: '#0b1d4d' },
]

export const defaultPalette = palettes[0]

export function getPalette(id: string | undefined | null) {
  return palettes.find((p) => p.id === id) ?? defaultPalette
}

/** The palette currently on the page (browser only). */
export function currentPalette() {
  if (typeof document === 'undefined') return defaultPalette
  return getPalette(document.documentElement.dataset.palette)
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

/** Five tones from dark to paper, as filter table values for R, G and B. */
export function toneTables(p: Palette, negative = false) {
  const shadow = hex(p.deep).map((v) => v * 0.55)
  const stops = [shadow, hex(p.deep), hex(p.ink), hex(p.mist), hex(p.paper)]
  const ordered = negative ? [...stops].reverse() : stops
  return [0, 1, 2].map((c) => ordered.map((s) => s[c].toFixed(3)).join(' ')) as [string, string, string]
}

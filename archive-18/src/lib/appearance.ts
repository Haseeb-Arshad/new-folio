import { useEffect, useState } from 'react'
import { currentPalette, getPalette, palettes, type Palette } from './palettes'
import { prefersReducedMotion } from './gsap'

type ViewTransitionDocument = Document & {
  startViewTransition?: (arg: (() => void) | { update: () => void; types: string[] }) => unknown
}

const EVENT = 'appearancechange'

export function isNight() {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'negative'
}

function syncThemeColor() {
  const p = currentPalette()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isNight() ? p.night : p.paper)
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode */
  }
}

/** Runs an appearance change inside a circular view transition that grows from `from`. */
export function withReveal(from: HTMLElement | null, update: () => void) {
  const doc = document as ViewTransitionDocument
  if (!doc.startViewTransition || prefersReducedMotion() || !from || document.visibilityState !== 'visible') return update()
  const r = from.getBoundingClientRect()
  document.documentElement.style.setProperty('--vt-x', `${r.left + r.width / 2}px`)
  document.documentElement.style.setProperty('--vt-y', `${r.top + r.height / 2}px`)
  try {
    doc.startViewTransition({ update, types: ['theme'] })
  } catch {
    doc.startViewTransition(update)
  }
}

export function setPalette(id: Palette['id']) {
  document.documentElement.dataset.palette = id
  store('palette', id)
  syncThemeColor()
  window.dispatchEvent(new Event(EVENT))
}

export function nextPalette() {
  const i = palettes.findIndex((p) => p.id === currentPalette().id)
  return palettes[(i + 1) % palettes.length]
}

export function setNight(night: boolean) {
  document.documentElement.dataset.theme = night ? 'negative' : 'paper'
  store('theme', night ? 'negative' : 'paper')
  syncThemeColor()
  window.dispatchEvent(new Event(EVENT))
}

/** The current palette and night mode, kept in step across components. */
export function useAppearance() {
  const [state, setState] = useState<{ palette: Palette; night: boolean }>({ palette: getPalette(null), night: false })
  useEffect(() => {
    const read = () => setState({ palette: currentPalette(), night: isNight() })
    read()
    window.addEventListener(EVENT, read)
    return () => window.removeEventListener(EVENT, read)
  }, [])
  return state
}

/**
 * Runs before first paint (inlined in the document head): restores the
 * palette and night mode so the page never flashes the wrong colours.
 */
export const appearanceBoot = `var p=null,t=null;try{p=localStorage.getItem('palette');t=localStorage.getItem('theme')}catch(e){}var P=${JSON.stringify(
  Object.fromEntries(palettes.map((p) => [p.id, [p.paper, p.night]])),
)};if(!P[p])p='${palettes[0].id}';d.dataset.palette=p;if(t==='negative')d.dataset.theme='negative';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',P[p][t==='negative'?1:0]);`

import { useSyncExternalStore } from 'react'

export type Mode = 'day' | 'night'
export type Sun = { alt: number; az: number; up: boolean }

/**
 * Roughly where the Sun is for whoever is looking, worked out from their own
 * clock and the season. It never asks where they are.
 * This also runs as an inline script before first paint, so keep it self-contained.
 */
export function sunAt(ms: number): Sun {
  const date = new Date(ms)
  const rad = Math.PI / 180
  const day = (ms - Date.UTC(date.getFullYear(), 0, 1)) / 86400000
  const tilt = -23.44 * Math.cos(((day + 10) / 365.25) * 2 * Math.PI) * rad
  const turn = ((date.getHours() * 60 + date.getMinutes() - 725) / 4) * rad
  const lat = 33 * rad
  const alt = Math.asin(Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(turn))
  const az = Math.atan2(Math.sin(turn), Math.cos(turn) * Math.sin(lat) - Math.tan(tilt) * Math.cos(lat))
  return { alt: alt / rad, az: az / rad + 180, up: alt / rad > -0.8 }
}

const KEY = 'sky'
const listeners = new Set<() => void>()
/** Day or night picked by hand, or null to follow the real time. */
let chosen: Mode | null = null
let mode: Mode = 'night'

export const themeColor = (m: Mode) => (m === 'day' ? '#c9d6e3' : '#000000')

function apply() {
  mode = chosen ?? (sunAt(Date.now()).up ? 'day' : 'night')
  document.documentElement.dataset.sky = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor(mode))
  for (const listener of listeners) listener()
}

export const sky = {
  get: () => mode,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  set(next: Mode) {
    // Picking what is already true outside goes back to following the clock.
    chosen = (sunAt(Date.now()).up ? 'day' : 'night') === next ? null : next
    try {
      if (chosen) sessionStorage.setItem(KEY, chosen)
      else sessionStorage.removeItem(KEY)
    } catch {
      /* private mode */
    }
    apply()
  },
  /** The light to draw: the real Sun when it is up, otherwise a mid-morning one. */
  sun(): Sun {
    const real = sunAt(Date.now())
    return real.alt > 4 ? real : { alt: 24, az: 146, up: true }
  },
  start() {
    chosen = null
    const asked = new URLSearchParams(location.search).get('sky')
    try {
      const saved = asked ?? sessionStorage.getItem(KEY)
      if (saved === 'day' || saved === 'night') chosen = saved
    } catch {
      /* private mode */
    }
    apply()
    const id = window.setInterval(() => chosen === null && apply(), 30_000)
    return () => window.clearInterval(id)
  },
}

export const useSky = () => useSyncExternalStore(sky.subscribe, sky.get, () => 'night' as Mode)

/** Sets day or night before first paint. */
export const skyBoot = `(function(){try{var q=/[?&]sky=(day|night)/.exec(location.search),s=q?q[1]:sessionStorage.getItem('${KEY}');document.documentElement.dataset.sky=s||((${sunAt.toString()})(Date.now()).up?'day':'night')}catch(e){}})()`

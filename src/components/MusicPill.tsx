import { useEffect, useRef, useState } from 'react'
import { site } from '#/content/site'
import { useAppearance } from '#/lib/appearance'
import { prefersReducedMotion } from '#/lib/gsap'
import { getPlayer, type Player } from '#/lib/music'

const DOTS = 5
const W = 34
const H = 22

/**
 * A little pill of dots in the corner. Quiet dots mean the music is off; on
 * hover they wake up, and while music plays they dance to it.
 */
export function MusicPill() {
  const [playing, setPlaying] = useState(false)
  const [hint, setHint] = useState(false)
  const [pulse, setPulse] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hover = useRef(false)
  const player = useRef<Player | null>(null)
  const { palette, night } = useAppearance()

  // A one-time nudge per visit, after the intro has had its moment.
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem('music-hint') === '1'
      sessionStorage.setItem('music-hint', '1')
    } catch {
      /* private mode */
    }
    if (seen) return
    const show = window.setTimeout(() => setHint(true), 4200)
    const hide = window.setTimeout(() => setHint(false), 9200)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  // Draw the dots.
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)
    const styles = getComputedStyle(document.documentElement)
    const quiet = styles.getPropertyValue('--fg').trim() || palette.deep
    const colours = night
      ? [palette.mist, palette.sensitizer, palette.paper, palette.mist, palette.sensitizer]
      : [palette.ink, palette.sensitizer, palette.mist, palette.ink, palette.sensitizer]
    const still = prefersReducedMotion()
    const bins = new Uint8Array(32)
    const level = new Array(DOTS).fill(0)
    let raf = 0

    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H)
      const awake = playing || hover.current
      const analyser = player.current?.analyser
      if (playing && analyser) analyser.getByteFrequencyData(bins)
      for (let i = 0; i < DOTS; i++) {
        const target = playing && analyser ? bins[2 + i * 3] / 255 : hover.current ? 0.35 + 0.25 * Math.sin(time / 260 + i * 0.9) : 0
        level[i] += (target - level[i]) * 0.25
        const x = 4 + i * ((W - 8) / (DOTS - 1))
        const lift = still ? 0 : level[i] * 7 * Math.sin(time / 180 + i * 1.3)
        const r = 1.7 + (awake ? level[i] * 1.8 : 0) + (i === 2 ? 0.3 : 0)
        ctx.beginPath()
        ctx.arc(x, H / 2 - lift, r, 0, Math.PI * 2)
        ctx.fillStyle = awake ? colours[i] : quiet
        ctx.globalAlpha = awake ? 1 : 0.75
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (awake && !still) raf = requestAnimationFrame(draw)
    }
    const wake = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(draw)
    }
    wake()
    const el = canvas.closest('button')
    const enter = () => {
      hover.current = true
      wake()
    }
    const leave = () => {
      hover.current = false
      wake()
    }
    el?.addEventListener('pointerenter', enter)
    el?.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      el?.removeEventListener('pointerenter', enter)
      el?.removeEventListener('pointerleave', leave)
    }
  }, [playing, palette, night])

  const toggle = async () => {
    setHint(false)
    setPulse((n) => n + 1)
    player.current ??= getPlayer(site.music)
    if (playing) {
      player.current.pause()
      setPlaying(false)
    } else {
      setPlaying(true)
      try {
        await player.current.play()
      } catch {
        setPlaying(false)
      }
    }
  }

  return (
    <div className="music">
      <button
        type="button"
        className="music__pill"
        aria-pressed={playing}
        aria-label={playing ? 'Pause the music' : 'Play some music'}
        title={playing ? 'Pause the music' : 'Play some music'}
        onClick={toggle}
      >
        <canvas ref={canvasRef} className="music__dots" style={{ width: W, height: H }} aria-hidden="true" />
        {pulse > 0 && <span key={pulse} className="music__pulse" aria-hidden="true" />}
      </button>
      {hint && (
        <span className="music__hint" role="status">
          a little music?
        </span>
      )}
    </div>
  )
}

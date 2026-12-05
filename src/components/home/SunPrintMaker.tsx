import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { site } from '#/content/site'
import { gsap, prefersReducedMotion } from '#/lib/gsap'
import { shapeByKey, shapes, type ShapeKey } from '#/lib/shapes'
import { useSiteState } from '#/lib/site-state'
import { currentPalette } from '#/lib/palettes'

type Item = { id: number; key: ShapeKey; x: number; y: number; rot: number; s: number }
type Phase = 'arrange' | 'exposing' | 'done'

const SHEET_W = 1600
const SHEET_H = 1000
/** Object size at scale 1, in sheet units. */
const BASE = 230

/** Mixes two hex colours: t = 0 gives a, t = 1 gives b. */
function mix(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('')
}

/** Colours come from the palette on the page, so the print matches the site. */
const COLORS = {
  get sensitizer() {
    return currentPalette().sensitizer
  },
  get exposed() {
    const p = currentPalette()
    return mix(p.sensitizer, p.deep, 0.55)
  },
  get prussian() {
    return currentPalette().ink
  },
  get paper() {
    return currentPalette().paper
  },
  get graphite() {
    return mix(currentPalette().deep, '#8a8a8a', 0.35)
  },
}

const START: Item[] = [
  { id: 1, key: 'fern', x: 0.2, y: 0.5, rot: -16, s: 1.55 },
  { id: 2, key: 'daisy', x: 0.47, y: 0.44, rot: 10, s: 1.05 },
  { id: 3, key: 'star', x: 0.68, y: 0.66, rot: 14, s: 0.62 },
  { id: 4, key: 'sprig', x: 0.83, y: 0.4, rot: 22, s: 1.15 },
]

const clamp = (v: number, min = 0.03, max = 0.97) => Math.min(max, Math.max(min, v))
const transformFor = (i: Item) =>
  `translate(${(i.x * SHEET_W).toFixed(1)} ${(i.y * SHEET_H).toFixed(1)}) rotate(${i.rot}) scale(${((BASE / 100) * i.s).toFixed(3)}) translate(-50 -50)`

/**
 * A tiny cyanotype studio: lay objects on sensitised paper, expose it to the
 * sun, wash it, and keep the print as an image.
 */
export function SunPrintMaker() {
  const { age, birthday } = useSiteState()
  const [items, setItems] = useState<Item[]>(START)
  const [phase, setPhase] = useState<Phase>('arrange')
  const [selected, setSelected] = useState<number | null>(null)
  const [announce, setAnnounce] = useState('')
  const sheetRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(100)
  const drag = useRef<{ id: number; dx: number; dy: number; pointerId: number } | null>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const lastTap = useRef<{ id: number; t: number } | null>(null)
  const lastPointer = useRef('mouse')

  const update = (id: number, patch: Partial<Item>) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const add = (key: ShapeKey) => {
    if (phase !== 'arrange') return
    const id = nextId.current++
    const item: Item = {
      id,
      key,
      x: 0.25 + Math.random() * 0.5,
      y: 0.3 + Math.random() * 0.4,
      rot: Math.round((Math.random() - 0.5) * 70),
      s: 0.75 + Math.random() * 0.45,
    }
    setItems((list) => [...list, item])
    setSelected(id)
    setAnnounce(`${shapeByKey[key].label} added to the paper.`)
  }

  const remove = (id: number) => {
    const item = items.find((i) => i.id === id)
    setItems((list) => list.filter((i) => i.id !== id))
    setSelected((current) => current === id ? null : current)
    if (item) setAnnounce(`${shapeByKey[item.key].label} removed.`)
  }

  const sheetPoint = (e: PointerEvent) => {
    const r = sheetRef.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
  }

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, item: Item) => {
    if (phase !== 'arrange' || e.button !== 0) return
    lastPointer.current = e.pointerType
    // Touch: two quick taps turn the object (dblclick is unreliable on phones).
    if (e.pointerType !== 'mouse') {
      const prev = lastTap.current
      if (prev && prev.id === item.id && e.timeStamp - prev.t < 320) {
        lastTap.current = null
        update(item.id, { rot: item.rot + 30 })
        return
      }
      lastTap.current = { id: item.id, t: e.timeStamp }
    }
    const p = sheetPoint(e)
    drag.current = { id: item.id, dx: p.x - item.x, dy: p.y - item.y, pointerId: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
    setSelected(item.id)
    setItems((list) => [...list.filter((i) => i.id !== item.id), item])
  }

  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    const p = sheetPoint(e)
    update(d.id, { x: clamp(p.x - d.dx), y: clamp(p.y - d.dy) })
  }

  const endDrag = (e: PointerEvent) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, item: Item) => {
    const step = e.shiftKey ? 0.06 : 0.015
    const moves: Record<string, Partial<Item>> = {
      ArrowLeft: { x: clamp(item.x - step) },
      ArrowRight: { x: clamp(item.x + step) },
      ArrowUp: { y: clamp(item.y - step) },
      ArrowDown: { y: clamp(item.y + step) },
      r: { rot: item.rot + 15 },
      R: { rot: item.rot - 15 },
      '+': { s: Math.min(2.2, item.s + 0.1) },
      '=': { s: Math.min(2.2, item.s + 0.1) },
      '-': { s: Math.max(0.4, item.s - 0.1) },
    }
    if (moves[e.key]) {
      e.preventDefault()
      update(item.id, moves[e.key])
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      remove(item.id)
    }
  }

  const expose = () => {
    const sheet = sheetRef.current
    if (!sheet || phase !== 'arrange' || items.length === 0) return
    setPhase('exposing')
    setSelected(null)
    setAnnounce('Exposing the print in the sun.')
    const objects = sheet.querySelectorAll('.maker__object-inner')
    const finish = () => {
      setPhase('done')
      setAnnounce('Your print is ready. You can save it as an image.')
    }
    if (prefersReducedMotion()) {
      gsap.set(sheet, { '--sheet': COLORS.prussian, '--sil': COLORS.paper })
      gsap.set(objects, { autoAlpha: 0 })
      finish()
      return
    }
    timeline.current = gsap
      .timeline({ onComplete: finish })
      .to(sheet, { '--sheet': COLORS.exposed, duration: 1.8, ease: 'sine.inOut' })
      .fromTo(sheet.querySelector('.maker__sun'), { xPercent: -70, opacity: 0 }, { xPercent: 70, opacity: 1, duration: 1.8, ease: 'sine.inOut' }, 0)
      .to(sheet.querySelector('.maker__sun'), { opacity: 0, duration: 0.4 }, '>-0.3')
      .to(objects, { y: -18, scale: 1.08, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'power2.in' }, '-=0.1')
      .to(sheet, { '--sheet': COLORS.prussian, '--sil': COLORS.paper, duration: 1.4, ease: 'power2.out' }, '+=0.2')
      .fromTo(sheet.querySelector('.maker__wash'), { scale: 0.2, opacity: 0.55 }, { scale: 2.6, opacity: 0, duration: 1.6, ease: 'power2.out' }, '<')
  }

  const rearrange = () => {
    const sheet = sheetRef.current
    timeline.current?.kill()
    if (sheet) {
      gsap.set(sheet, { '--sheet': COLORS.sensitizer, '--sil': COLORS.sensitizer })
      gsap.set(sheet.querySelectorAll('.maker__object-inner'), { clearProps: 'all' })
    }
    setPhase('arrange')
    setAnnounce('Back to arranging. The paper is fresh.')
  }

  const save = async () => {
    try {
      await document.fonts?.load('64px "Reenie Beanie"')
    } catch {
      /* fall back to the default cursive */
    }
    const W = 2000
    const pad = 120
    const w = W - pad * 2
    const h = w / (SHEET_W / SHEET_H)
    const H = Math.round(h + pad * 2 + 90)
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = COLORS.paper
    ctx.fillRect(0, 0, W, H)

    // Brushed emulsion: a solid field with ragged, streaky left and right edges.
    ctx.fillStyle = COLORS.prussian
    ctx.fillRect(pad, pad, w, h)
    for (let y = pad - 6; y < pad + h + 6; ) {
      const bh = 3 + Math.random() * 12
      const left = Math.random() * 46
      const right = Math.random() * 46
      ctx.beginPath()
      ctx.roundRect(pad - left, y, left + 24, bh, bh / 2)
      ctx.roundRect(pad + w - 24, y, right + 24, bh, bh / 2)
      ctx.fill()
      y += bh * (0.5 + Math.random() * 0.7)
    }
    // Emulsion grain.
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(5,15,50,0.08)'
      ctx.fillRect(pad + Math.random() * w, pad + Math.random() * h, 2, 2)
    }

    // Silhouettes, soft at the edges like real photograms.
    ctx.save()
    ctx.translate(pad, pad)
    ctx.scale(w / SHEET_W, h / SHEET_H)
    for (const item of items) {
      const path = new Path2D(shapeByKey[item.key].d)
      ctx.save()
      ctx.translate(item.x * SHEET_W, item.y * SHEET_H)
      ctx.rotate((item.rot * Math.PI) / 180)
      const s = (BASE / 100) * item.s
      ctx.scale(s, s)
      ctx.translate(-50, -50)
      ctx.shadowColor = 'rgba(243,245,242,0.85)'
      ctx.shadowBlur = 14
      ctx.fillStyle = COLORS.paper
      ctx.fill(path)
      ctx.restore()
    }
    ctx.restore()

    // Pencil notes in the margin, the way printmakers sign their work.
    const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
    ctx.fillStyle = COLORS.graphite
    ctx.font = '64px "Reenie Beanie", cursive'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(`for ${site.firstName}, ${date}`, pad, H - pad / 2)
    ctx.textAlign = 'right'
    ctx.fillText(`sun print, edition ${age}`, W - pad, H - pad / 2)

    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `sun-print-for-${site.firstName.toLowerCase()}.png`
    a.click()
    setAnnounce('Print saved as an image.')
  }

  const busy = phase !== 'arrange'
  const selectedItem = items.find((item) => item.id === selected)

  return (
    <section id="sun-print" className="maker" aria-labelledby="maker-title" tabIndex={-1}>
      <div className="maker__intro">
        <h2 id="maker-title" className="section-title">
          {birthday ? `Make ${site.firstName} a birthday print` : 'Make a sun print'}
        </h2>
        <p className="maker__lede">
          Add a leaf, flower or star from the tray. Drag it into place, then expose the paper to reveal a silhouette you can download.
        </p>
      </div>

      <div className="maker__studio">
        <div className="maker__tray" role="group" aria-label="Things to lay on the paper">
          {shapes.map((s) => (
            <button key={s.key} type="button" className="maker__pick" onClick={() => add(s.key)} disabled={busy}>
              <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                <path d={s.d} fill={s.color} />
                {s.detail && <path d={s.detail.d} fill={s.detail.color} />}
              </svg>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <div
          ref={sheetRef}
          className="maker__sheet"
          data-phase={phase}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null)
          }}
        >
          <svg className="maker__silhouettes" viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} aria-hidden="true" focusable="false">
            <defs>
              <filter id="maker-soft" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="2.4" />
              </filter>
            </defs>
            <g filter="url(#maker-soft)">
              {items.map((i) => (
                <path key={i.id} d={shapeByKey[i.key].d} transform={transformFor(i)} />
              ))}
            </g>
          </svg>
          <span className="maker__sun" aria-hidden="true" />
          <span className="maker__wash" aria-hidden="true" />

          {items.map((i) => {
            const shape = shapeByKey[i.key]
            return (
              <button
                key={i.id}
                type="button"
                className="maker__object"
                data-selected={selected === i.id ? '' : undefined}
                data-cursor={busy ? undefined : 'Drag'}
                disabled={busy}
                style={{ '--x': i.x, '--y': i.y, '--r': `${i.rot}deg`, '--s': i.s } as CSSProperties}
                onPointerDown={(e) => onPointerDown(e, i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                onDoubleClick={() => {
                  if (lastPointer.current === 'mouse') update(i.id, { rot: i.rot + 30 })
                }}
                onFocus={() => setSelected(i.id)}
                aria-label={`${shape.label}. Arrow keys move it, R turns it, plus and minus resize it, Delete removes it.`}
              >
                <span className="maker__object-inner">
                  <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                    <path d={shape.d} fill={shape.color} />
                    {shape.detail && <path d={shape.detail.d} fill={shape.detail.color} />}
                  </svg>
                </span>
              </button>
            )
          })}

          {items.length === 0 && phase === 'arrange' && (
            <p className="maker__empty">The paper is empty. Pick something from the tray to lay on it.</p>
          )}
          {phase === 'done' && (
            <p className="maker__caption pencil">
              for {site.firstName}, edition {age}
            </p>
          )}
        </div>
      </div>

      {phase === 'arrange' && (
        <div className="maker__actions maker__tools" role="group" aria-label="Edit an object on the paper">
          <p>{selectedItem ? `${shapeByKey[selectedItem.key].label} selected` : 'Select an object on the paper to edit it.'}</p>
          <button type="button" className="chip" disabled={!selectedItem} onClick={() => {
            if (selectedItem) update(selectedItem.id, { rot: selectedItem.rot + 30 })
          }}>
            Rotate
          </button>
          <button type="button" className="chip" disabled={!selectedItem || selectedItem.s >= 2.2} onClick={() => {
            if (selectedItem) update(selectedItem.id, { s: Math.min(2.2, selectedItem.s + 0.1) })
          }}>
            Enlarge
          </button>
          <button type="button" className="chip" disabled={!selectedItem || selectedItem.s <= 0.4} onClick={() => {
            if (selectedItem) update(selectedItem.id, { s: Math.max(0.4, selectedItem.s - 0.1) })
          }}>
            Shrink
          </button>
          <button type="button" className="chip" disabled={!selectedItem} onClick={() => {
            if (selectedItem) remove(selectedItem.id)
          }}>
            Remove
          </button>
        </div>
      )}

      <div className="maker__actions">
        {phase === 'done' ? (
          <>
            <button type="button" className="button button--solid" onClick={save}>
              Download PNG
            </button>
            <button type="button" className="button" onClick={rearrange}>
              Edit this print
            </button>
          </>
        ) : (
          <>
            <button type="button" className="button button--solid" onClick={expose} disabled={busy || items.length === 0}>
              {phase === 'exposing' ? 'Exposing…' : 'Expose print'}
            </button>
            <button type="button" className="button" onClick={() => {
              setItems([])
              setSelected(null)
              setAnnounce('Paper cleared.')
            }} disabled={busy || items.length === 0}>
              Clear paper
            </button>
          </>
        )}
      </div>
      <details className="maker__process">
        <summary>How a real sun print works</summary>
        <p>
          In a cyanotype, a leaf blocks UV light from reaching the coated paper beneath it. After a water rinse,
          the exposed areas turn Prussian blue and the leaf leaves a pale silhouette.
        </p>
        <a href="https://www.kew.org/read-and-watch/cyanotype-photography" className="text-link">See Kew’s guide to cyanotypes</a>
      </details>
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
    </section>
  )
}

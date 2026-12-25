import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

/** The visitor's own region and offset, from their clock settings. Their location is never asked for. */
function readPlace() {
  const part = (timeZoneName: 'shortGeneric' | 'shortOffset') =>
    new Intl.DateTimeFormat('en', { timeZoneName }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? ''
  const region = /^(.+) Time$/.exec(part('shortGeneric'))?.[1]
  const city = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop()?.replace(/_/g, ' ')
  return [region ?? city, part('shortOffset')].filter(Boolean).join(' · ')
}

/** One digit. When it changes, the old one rolls out and the new one rolls in. */
function Digit({ value, soft }: { value: string; soft: boolean }) {
  const [pair, setPair] = useState({ now: value, was: '' })
  if (pair.now !== value) setPair({ now: value, was: pair.now })
  return (
    <span className={soft ? 'cell cell--soft' : 'cell'}>
      {pair.was && (
        <span key={`${pair.was}-${pair.now}`} className="glyph glyph--out">
          {pair.was}
        </span>
      )}
      <span key={pair.now} className={pair.was ? 'glyph glyph--in' : 'glyph'}>
        {pair.now}
      </span>
    </span>
  )
}

/** A running clock. Point at it, or press it, to see where that time is from. */
export function Clock() {
  const [now, setNow] = useState<Date | null>(null)
  const [place, setPlace] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let timer = 0
    const tick = () => {
      setNow(new Date())
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    setPlace(readPlace())
    tick()
    return () => window.clearTimeout(timer)
  }, [])

  const minutes = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : ''
  const face = now ? `${minutes}:${pad(now.getSeconds())}` : ''

  return (
    <button
      type="button"
      className="clock"
      data-ready={now ? '' : undefined}
      aria-expanded={open}
      aria-label={now ? `${minutes}, ${place.replace(' · ', ', ')}` : 'Clock'}
      onClick={() => setOpen(!open)}
      onBlur={() => setOpen(false)}
    >
      <span className="clock__place" aria-hidden="true">
        {place}
      </span>
      <span className="clock__face" aria-hidden="true">
        {[...face].map((value, i) => (
          <Digit key={i} value={value} soft={i > 4} />
        ))}
      </span>
    </button>
  )
}

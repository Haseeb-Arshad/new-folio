import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { site } from '#/content/site'
import { sunTimes } from '#/lib/sun'

type Sky = { time: string; up: boolean; progress: number; sunrise: string; sunset: string }

function readSky(now: Date): Sky {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: site.timeZone })
      .format(d)
      .replace(/\s/g, ' ')
  const { lat, lon } = site.coords
  const today = sunTimes(now, lat, lon)
  // After sunset, the next sunrise is tomorrow's.
  const sunrise = now > today.sunset ? sunTimes(new Date(now.getTime() + 86_400_000), lat, lon).sunrise : today.sunrise
  const up = now >= today.sunrise && now <= today.sunset
  const span = today.sunset.getTime() - today.sunrise.getTime()
  const progress = up ? (now.getTime() - today.sunrise.getTime()) / span : now < today.sunrise ? 0 : 1
  return { time: fmt(now), up, progress, sunrise: fmt(sunrise), sunset: fmt(today.sunset) }
}

/**
 * The home page ends with the sky over her city: the local time and where
 * the sun is, because a sun print only works while it is up.
 */
export function SkySection() {
  // The clock is only known in the browser; the server renders a still sheet.
  const [sky, setSky] = useState<Sky | null>(null)

  useEffect(() => {
    const tick = () => setSky(readSky(new Date()))
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  // The sun travels along a half-ellipse from sunrise (left) to sunset (right).
  const p = sky?.progress ?? 0.5
  const angle = Math.PI * (1 - p)
  const sunX = 200 + 170 * Math.cos(angle)
  const sunY = 190 - 150 * Math.sin(angle)

  return (
    <section className="sky" aria-labelledby="sky-title">
      <div className="sky__print">
        <div>
          <h2 id="sky-title" className="sky__title">
            {sky ? `It’s ${sky.time} in ${site.city}.` : `The sky over ${site.city}`}
          </h2>
          <p className="sky__lede" aria-live="polite">
            {!sky
              ? 'Where the sun is right now, over the Margalla Hills.'
              : sky.up
                ? `The sun is out, warm and generous. A perfect hour for pressing petals into light. It sets at ${sky.sunset}.`
                : `The sun has gone to sleep behind the hills, so the prints will wait for morning. It rises again at ${sky.sunrise}.`}
          </p>
          <div className="sky__links">
            <Link to="/collection" className="text-link">
              Browse the collection
            </Link>
            <Link to="/about" className="text-link">
              More about {site.firstName}
            </Link>
          </div>
        </div>
        <svg className="sky__arc" viewBox="0 0 400 228" aria-hidden="true" data-up={sky?.up ? '' : undefined}>
          <path d="M30 190 A170 150 0 0 1 370 190" className="sky__path" />
          <line x1="10" y1="190" x2="390" y2="190" className="sky__horizon" />
          <clipPath id="sky-above">
            <rect x="0" y="0" width="400" height="190" />
          </clipPath>
          {sky && (
            <g clipPath="url(#sky-above)">
              {/* Below the horizon the sun only peeks out, at the side it set or will rise. */}
              <circle className="sky__sun" r="15" cx={sunX} cy={sky.up ? sunY : 199} />
            </g>
          )}
          {sky && (
            <>
              <text x="30" y="218" className="sky__label">
                sunrise {sky.sunrise}
              </text>
              <text x="370" y="218" textAnchor="end" className="sky__label">
                sunset {sky.sunset}
              </text>
            </>
          )}
        </svg>
      </div>
    </section>
  )
}

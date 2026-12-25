import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { site } from '#/content/site'
import { shootingStar } from '#/components/Backdrop'
import { Clock } from '#/components/Clock'
import { Mark, MoonIcon, SunIcon } from '#/components/Icons'
import { Letters } from '#/components/Letters'
import { SoundButton } from '#/components/SoundButton'
import { scene } from '#/lib/scene'
import { sky, useSky } from '#/lib/sky'
import { useReveal } from '#/lib/useReveal'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const mode = useSky()
  const other = mode === 'day' ? 'night' : 'day'
  const words = useRef<HTMLHeadingElement>(null)
  useReveal(words, 0.7)

  useEffect(() => {
    scene.words = words.current
    return () => void (scene.words = null)
  }, [])

  // A shooting star passes by itself now and then.
  useEffect(() => {
    let timer = 0
    const next = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) shootingStar(innerWidth * (0.35 + Math.random() * 0.6), innerHeight * (0.05 + Math.random() * 0.35))
        next()
      }, 9000 + Math.random() * 14000)
    }
    next()
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      <header className="bar">
        <button
          type="button"
          className="tool tool--mark"
          aria-label={mode === 'day' ? 'Let the light in again' : 'Spin the stars'}
          onClick={() => {
            if (mode === 'day') scene.reopen = true
            else scene.push = Math.min(2.4, scene.push + 1.3)
          }}
        >
          <Mark />
        </button>
        <div className="bar__end">
          <Clock />
          <SoundButton />
        </div>
      </header>

      <main id="main">
        <h1 ref={words} className="words">
          <Letters text={site.intro} />{' '}
          <span className="quiet">
            <Letters text={site.after} />
          </span>
        </h1>
      </main>

      <footer className="bar bar--foot">
        <button type="button" className="tool" title={`Show the ${other}`} aria-label={`Show the ${other}`} onClick={() => sky.set(other)}>
          {mode === 'day' ? <MoonIcon /> : <SunIcon />}
        </button>
      </footer>
    </>
  )
}

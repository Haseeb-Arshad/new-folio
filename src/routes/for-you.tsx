import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { site } from '#/content/site'
import { gsap, prefersReducedMotion, useGSAP } from '#/lib/gsap'
import { Photogram } from '#/components/Photogram'
import { openLetter } from '#/server/letter'
import type { Letter } from '#/server/letter-content'

export const Route = createFileRoute('/for-you')({
  head: () => ({
    meta: [
      { title: `For ${site.firstName}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: ForYou,
})

type Status = 'idle' | 'checking' | 'wrong' | 'offline'

function ForYou() {
  const open = useServerFn(openLetter)
  const [letter, setLetter] = useState<Letter | null>(null)
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const sheetRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'checking') return
    if (!value.trim()) {
      setStatus('wrong')
      inputRef.current?.focus()
      return
    }
    setStatus('checking')
    try {
      const result = await open({ data: { passphrase: value } })
      if (result.ok) {
        setLetter(result.letter)
        return
      }
      setStatus('wrong')
      inputRef.current?.select()
      if (!prefersReducedMotion() && sheetRef.current) {
        gsap.fromTo(sheetRef.current, { x: -10 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' })
      }
    } catch {
      setStatus('offline')
    }
  }

  if (letter) return <LetterView letter={letter} />

  const message =
    status === 'wrong'
      ? 'That isn’t it. Check the hint and try again.'
      : status === 'offline'
        ? 'The letter couldn’t be fetched. Check your connection and try again.'
        : ''

  return (
    <section className="gate" aria-labelledby="gate-title">
      <div ref={sheetRef} className="gate__sheet">
        <p className="pencil gate__note">for {site.firstName.toLowerCase()} only</p>
        <h1 id="gate-title" className="gate__title">
          There’s a letter here for you.
        </h1>
        <form className="gate__form" onSubmit={onSubmit} noValidate>
          <label htmlFor="passphrase">Passphrase</label>
          <p id="passphrase-hint" className="gate__hint">
            {site.letterHint}
          </p>
          <div className="gate__row">
            <input
              ref={inputRef}
              id="passphrase"
              name="passphrase"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                if (status === 'wrong' || status === 'offline') setStatus('idle')
              }}
              aria-invalid={status === 'wrong' || undefined}
              aria-describedby="passphrase-hint passphrase-message"
            />
            <button type="submit" className="button button--solid" disabled={status === 'checking'}>
              {status === 'checking' ? 'Opening…' : 'Open the letter'}
            </button>
          </div>
          <p id="passphrase-message" className="gate__error" role="status" aria-live="polite">
            {message}
          </p>
        </form>
      </div>
    </section>
  )
}

/** The letter is exposed like a print: the yellow sheet turns blue, then the words come up. */
function LetterView({ letter }: { letter: Letter }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.letter__greeting')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [])

  // useGSAP reverts these tweens on cleanup, so a re-run never reads a
  // half-hidden state as its end point.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .from('.letter__sheet', { backgroundColor: '#d4d99a', duration: 1.8, ease: 'power1.inOut', clearProps: 'backgroundColor' })
        .from('.letter__flower', { opacity: 0, scale: 0.92, duration: 1.6, stagger: 0.25 }, 0.3)
        .from(
          '.letter__greeting, .letter__p, .letter__signoff, .letter__signature',
          { opacity: 0, filter: 'blur(10px)', y: 10, duration: 1.2, stagger: 0.32, clearProps: 'filter,transform' },
          1,
        )
        .from('.letter__back', { opacity: 0, duration: 0.8 }, '-=0.4')
    },
    { scope: ref },
  )

  return (
    <article ref={ref} className="letter" aria-labelledby="letter-greeting">
      <div className="letter__sheet">
        <span className="letter__flower letter__flower--a" aria-hidden="true">
          <Photogram shape="daisy" />
        </span>
        <span className="letter__flower letter__flower--b" aria-hidden="true">
          <Photogram shape="fern" />
        </span>
        <h1 id="letter-greeting" className="letter__greeting" tabIndex={-1}>
          {letter.greeting}
        </h1>
        {letter.paragraphs.map((text, i) => (
          <p key={i} className="letter__p">
            {text}
          </p>
        ))}
        <p className="letter__signoff">{letter.signoff}</p>
        <p className="letter__signature">{letter.signature}</p>
      </div>
      <Link to="/" className="button letter__back">
        Back to your site
      </Link>
    </article>
  )
}

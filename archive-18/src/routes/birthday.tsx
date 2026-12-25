import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { site } from '#/content/site'
import { Photogram } from '#/components/Photogram'
import { Confetti } from '#/components/Birthday'
import { useSiteState } from '#/lib/site-state'

export const Route = createFileRoute('/birthday')({
  head: () => ({ meta: [{ title: `Happy birthday, ${site.firstName}` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: BirthdayPage,
})

function BirthdayPage() {
  const { age } = useSiteState()
  const [letterOpen, setLetterOpen] = useState(false)
  return (
    <article className="birthday-page">
      <Confetti />
      <section className="birthday-hero">
        <div className="birthday-hero__flowers" aria-hidden="true"><Photogram shape="daisy" /><Photogram shape="sprig" /></div>
        <p className="birthday-kicker">A day made for you · edition {age}</p>
        <h1>Happy birthday,<br /><em>{site.firstName}.</em></h1>
        <p>Here’s to another year of things worth finding, making and remembering.</p>
        <a href="#birthday-wishes" className="birthday-scroll">A little something for you ↓</a>
      </section>
      <section id="birthday-wishes" className="birthday-wishes">
        <p className="birthday-kicker">A wish for your next chapter</p>
        <h2>May this year bring you<br /><em>beautiful surprises.</em></h2>
        <div className="birthday-wishes__cards">
          <p>More songs that feel like they were made for you.</p>
          <p>More moments that make you stop and look up.</p>
          <p>More days that become your favourite memories.</p>
        </div>
      </section>
      <section className="birthday-love">
        <p className="birthday-kicker">A little reminder</p>
        <h2>My love, you are <em>brilliant.</em></h2>
        <p>
          The way you think, the way you care and the light you bring into a room mean so much to me.
          I hope you always see the wonderful person I see in you.
        </p>
      </section>
      <section className="birthday-keepsakes" aria-labelledby="keepsakes-title">
        <div className="birthday-keepsakes__intro">
          <p className="birthday-kicker">A little something for you</p>
          <h2 id="keepsakes-title">A whole lot of love, <em>just for you.</em></h2>
          <p>For all the little things that make you smile, and all the beautiful days still to come.</p>
        </div>
        <img className="birthday-keepsakes__art" src="/images/birthday/little-bouquet.png" alt="Two little rabbits sharing a bouquet of flowers" width="1024" height="1024" loading="lazy" />
      </section>
      <section className="birthday-together">
        <p className="birthday-kicker">For all the days ahead</p>
        <h2>Here’s to every <em>beginning.</em></h2>
        <p>To the stories still unwritten, the places we’ll discover and the ordinary moments made beautiful by sharing them with you.</p>
      </section>
      <section className="birthday-night" aria-labelledby="birthday-night-title">
        <div className="birthday-night__message">
          <p className="birthday-kicker">A wish, just for you</p>
          <h2 id="birthday-night-title">May your world always feel <em>full of possibility.</em></h2>
          <p>And may you never forget how much joy you bring to mine.</p>
        </div>
      </section>
      <section className="birthday-finale">
        <span className="birthday-finale__flower" aria-hidden="true"><Photogram shape="daisy" /></span>
        <p className="birthday-kicker">One last thing</p>
        <h2>There’s a letter<br /><em>waiting for you.</em></h2>
        <p>For the words that deserve their own little place.</p>
        <button type="button" className="button button--solid" onClick={() => setLetterOpen(true)}>Find your letter</button>
        <Link to="/" className="birthday-home">Back to your little world</Link>
      </section>
      {letterOpen && <BirthdayLetter onClose={() => setLetterOpen(false)} />}
    </article>
  )
}

function BirthdayLetter({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    dialogRef.current?.showModal()
    return () => window.clearTimeout(timerRef.current)
  }, [])

  function close() {
    if (closing) return
    setClosing(true)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timerRef.current = window.setTimeout(() => {
      dialogRef.current?.close()
      onClose()
    }, reducedMotion ? 0 : 240)
  }

  return (
    <dialog
      ref={dialogRef}
      className="birthday-letter"
      data-closing={closing ? '' : undefined}
      aria-labelledby="birthday-letter-title"
      data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
    >
      <div className="birthday-letter__paper">
        <button type="button" className="birthday-letter__close" aria-label="Close letter" onClick={close} autoFocus>×</button>
        <p className="birthday-kicker">For you, with love</p>
        <h2 id="birthday-letter-title">My dearest {site.firstName},</h2>
        <div className="birthday-letter__words">
          <p>You are my whole world, and somehow you make it feel bigger, brighter and full of possibility.</p>
          <p>You are the beginning of so many beautiful things. I wish you the beginning of everything your heart is dreaming of.</p>
          <p>May this year be gentle with you. May it give you reasons to laugh, courage to follow every curiosity and moments that remind you how deeply you are loved.</p>
          <p>Wherever the next chapter takes us, I’m grateful I get to know you, cheer for you and hold you close in my heart.</p>
        </div>
        <p className="birthday-letter__signature">With all my love ♡</p>
      </div>
    </dialog>
  )
}

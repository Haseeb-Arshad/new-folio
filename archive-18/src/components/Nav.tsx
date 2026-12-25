import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { site } from '#/content/site'
import { ThemeToggle } from './ThemeToggle'
import { MusicPill } from './MusicPill'
import { PaletteCube } from './PaletteCube'

export function Nav() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y > last + 6 && y > 200) setHidden(true)
      else if (y < last - 6 || y <= 200) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="nav" data-hidden={hidden ? '' : undefined} onFocusCapture={() => setHidden(false)}>
      <Link to="/" className="nav__name">
        {site.firstName} {site.lastName}
      </Link>
      <nav aria-label="Main" className="nav__menu">
        <Link to="/collection" className="nav__link">
          Collection
        </Link>
        <Link to="/about" className="nav__link">
          About
        </Link>
      </nav>
      <div className="nav__tools">
        <MusicPill />
        <PaletteCube />
        <ThemeToggle />
      </div>
    </header>
  )
}

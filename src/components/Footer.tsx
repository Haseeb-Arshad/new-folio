import { Link } from '@tanstack/react-router'
import { fullName, site } from '#/content/site'
import { useSiteState } from '#/lib/site-state'
import { PaletteSwatches } from './PaletteCube'
import { ThemeToggle } from './ThemeToggle'
import { scrollToTarget, useLenis } from './SmoothScroll'

export function Footer() {
  const { age } = useSiteState()
  const lenis = useLenis()

  return (
    <footer className="footer">
      <div className="footer__row">
        <div className="footer__start">
          <nav className="footer__links" aria-label="Footer">
            <Link to="/collection">Collection</Link>
            <Link to="/about">About</Link>
          </nav>
          <div className="footer__paint">
            <p className="pencil">paint it in another flower</p>
            <div className="footer__paint-row">
              <PaletteSwatches />
              <ThemeToggle />
            </div>
          </div>
        </div>
        <button type="button" className="footer__top" onClick={() => scrollToTarget(lenis, 0)}>
          Back to top
        </button>
      </div>
      <p className="footer__mark" aria-hidden="true">
        <span>
          {site.firstName} {site.lastName}
        </span>
      </p>
      <div className="footer__base">
        <p className="pencil">
          edition {age}, pressed with love in {site.city}
        </p>
        <p>
          © {new Date().getFullYear()} {fullName}
        </p>
      </div>
    </footer>
  )
}

import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { fullName, site } from '#/content/site'
import { useSiteState } from '#/lib/site-state'
import { PaletteSwatches } from './PaletteCube'
import { ThemeToggle } from './ThemeToggle'
import { scrollToTarget, useLenis } from './SmoothScroll'

/** Scales a single line of text so it fills its parent's width exactly. */
function useFitText<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    const parent = el?.parentElement
    if (!el || !parent) return
    const fit = () => {
      el.style.fontSize = '100px'
      const width = el.getBoundingClientRect().width
      const styles = getComputedStyle(parent)
      const available = parent.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight)
      if (width > 0) el.style.fontSize = `${(100 * available) / width}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(parent)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [])
  return ref
}

export function Footer() {
  const { age } = useSiteState()
  const lenis = useLenis()
  const markRef = useFitText<HTMLSpanElement>()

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
        <span ref={markRef}>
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

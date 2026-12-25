import { Link } from '@tanstack/react-router'
import { shapeByKey } from '#/lib/shapes'

/** A sheet that never saw the sun. */
export function NotFound() {
  return (
    <section className="notfound" aria-labelledby="notfound-title">
      <div className="notfound__sheet">
        <svg className="notfound__ghost" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <path d={shapeByKey.fern.d} />
        </svg>
        <p className="pencil notfound__note">underexposed</p>
        <h1 id="notfound-title" className="notfound__title">
          This page didn’t develop.
        </h1>
        <p className="notfound__text">The link may be old, or the address may have a typo.</p>
        <Link to="/" className="button button--solid">
          Back to the home page
        </Link>
      </div>
    </section>
  )
}

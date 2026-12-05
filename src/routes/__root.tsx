import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import frauncesUrl from '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2?url'
import appCss from '../styles/app.css?url'
import { fullName, site } from '#/content/site'
import { SiteStateProvider } from '#/lib/site-state'
import { appearanceBoot } from '#/lib/appearance'
import { defaultPalette } from '#/lib/palettes'
import { SmoothScroll } from '#/components/SmoothScroll'
import { SvgDefs } from '#/components/SvgDefs'
import { BirthdayBanner } from '#/components/Birthday'
import { Nav } from '#/components/Nav'
import { Footer } from '#/components/Footer'
import { Cursor } from '#/components/Cursor'
import { NotFound } from '#/components/NotFound'

const title = `${fullName}, ${site.role}`

/**
 * Runs before first paint: marks that JS is on, restores the negative theme,
 * and decides whether the first-visit intro plays (home page, once per tab).
 */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');${appearanceBoot}var s=false;try{s=sessionStorage.getItem('intro-seen')==='1'}catch(e){}var r=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.intro=!s&&!r&&location.pathname==='/'?'play':'skip'})()`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title },
      { name: 'description', content: site.tagline },
      { name: 'author', content: fullName },
      { name: 'theme-color', content: defaultPalette.paper },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: fullName },
      { property: 'og:title', content: title },
      { property: 'og:description', content: site.tagline },
      { property: 'og:url', content: site.url },
      { property: 'og:image', content: `${site.url}/og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: fullName,
          description: site.tagline,
          url: site.url,
          image: `${site.url}${site.portrait.src}`,
          address: { '@type': 'PostalAddress', addressLocality: site.city },
        },
      },
    ],
    links: [
      { rel: 'preload', href: frauncesUrl, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: ErrorView,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-palette={defaultPalette.id} suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return (
    <SiteStateProvider>
      <SmoothScroll>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SvgDefs />
        <BirthdayBanner />
        <Nav />
        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </SmoothScroll>
    </SiteStateProvider>
  )
}

function ErrorView({ error }: ErrorComponentProps) {
  const router = useRouter()
  if (import.meta.env.DEV) console.error(error)
  return (
    <section className="notfound" aria-labelledby="error-title">
      <div className="notfound__sheet">
        <p className="pencil notfound__note">overexposed</p>
        <h1 id="error-title" className="notfound__title">
          Something went wrong on this page.
        </h1>
        <p className="notfound__text">Try loading it again. If it keeps happening, the home page still works.</p>
        <div className="gate__row">
          <button type="button" className="button button--solid" onClick={() => router.invalidate()}>
            Try again
          </button>
          <Link to="/" className="button">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  )
}

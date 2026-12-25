import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'
import appCss from '../styles/app.css?url'
import { site } from '#/content/site'
import { Backdrop } from '#/components/Backdrop'
import { sky, skyBoot, themeColor } from '#/lib/sky'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: site.name },
      { name: 'description', content: site.intro },
      // A personal page: search engines are asked to leave it out.
      { name: 'robots', content: 'noindex, nofollow' },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: site.name },
      { property: 'og:description', content: site.intro },
      { property: 'og:url', content: site.url },
      { property: 'og:image', content: `${site.url}/og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'preload', href: '/fonts/inter-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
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
    <html lang="en" data-sky="night" suppressHydrationWarning>
      <head>
        <HeadContent />
        <meta name="theme-color" content={themeColor('night')} suppressHydrationWarning />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: skyBoot }} />
        <noscript>
          <style>{'.c{opacity:1!important;filter:none!important}'}</style>
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  useEffect(() => sky.start(), [])
  return (
    <>
      <Backdrop />
      <div className="frame">
        <Outlet />
      </div>
    </>
  )
}

export function NotFound() {
  return (
    <main className="alone">
      <h1 className="words">There’s nothing at this address.</h1>
      <p>
        <Link to="/" className="back">
          Go back to the page
        </Link>
      </p>
    </main>
  )
}

function ErrorView({ error }: ErrorComponentProps) {
  const router = useRouter()
  if (import.meta.env.DEV) console.error(error)
  return (
    <main className="alone">
      <h1 className="words">This page didn’t load.</h1>
      <p>
        <button type="button" className="back" onClick={() => router.invalidate()}>
          Try again
        </button>
      </p>
    </main>
  )
}

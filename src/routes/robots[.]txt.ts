import { createFileRoute } from '@tanstack/react-router'
import { site } from '#/content/site'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(['User-agent: *', 'Disallow: /for-you', '', `Sitemap: ${site.url}/sitemap.xml`, ''].join('\n'), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }),
    },
  },
})

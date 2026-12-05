import { createFileRoute } from '@tanstack/react-router'
import { collection } from '#/content/collection'
import { site } from '#/content/site'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const paths = ['/', '/collection', '/about', ...collection.map((item) => `/collection/${item.slug}`)]
        const body = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...paths.map((path) => `  <url><loc>${site.url}${path}</loc></url>`),
          '</urlset>',
          '',
        ].join('\n')
        return new Response(body, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})

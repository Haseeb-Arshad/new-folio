import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { NotFound } from './routes/__root'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createTanStackRouter({ routeTree, defaultNotFoundComponent: NotFound })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

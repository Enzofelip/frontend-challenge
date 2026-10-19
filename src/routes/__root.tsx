import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, HeadContent, Outlet } from '@tanstack/react-router'
import { NotFoundPage } from './-layout/not-found-page'
import { RouteError } from './-layout/route-error'
import { SiteFooter } from './-layout/site-footer'
import { SiteHeader } from './-layout/site-header'
import { SkipLink } from './-layout/skip-link'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({ meta: [{ title: 'NFT Marketplace' }] }),
  component: RootLayout,
  notFoundComponent: () => <NotFoundPage />,
  errorComponent: RouteError,
})

function RootLayout() {
  return (
    <>
      <HeadContent />
      <SkipLink />
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </>
  )
}

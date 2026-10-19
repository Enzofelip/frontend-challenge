import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { isApiError } from '@/shared/http'
import { Button } from '@/shared/ui/button'

/** Route-level error with a retry that resets both the query and the router state. */
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter()
  const { reset } = useQueryErrorResetBoundary()

  useEffect(() => {
    reset()
  }, [reset])

  const transient = isApiError(error) && error.retryable

  return (
    <section
      role="alert"
      className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center"
    >
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">
        {transient
          ? 'We could not reach the marketplace. Check your connection and try again.'
          : 'An unexpected error happened while loading this page.'}
      </p>
      <Button onClick={() => void router.invalidate()}>Try again</Button>
    </section>
  )
}

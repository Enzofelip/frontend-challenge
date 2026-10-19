import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'

export function NotFoundPage({
  title = 'Page not found',
  message,
}: {
  title?: string
  message?: string
}) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center">
      <p className="font-mono text-sm text-primary">404</p>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">
        {message ?? 'The address may be mistyped, or the page no longer exists.'}
      </p>
      <Button asChild>
        <Link to="/">Back to the marketplace</Link>
      </Button>
    </section>
  )
}

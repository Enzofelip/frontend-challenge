/**
 * Scaffold-only page shell for routes whose slice is not implemented yet.
 * It states plainly that nothing happens here (no fake success).
 */
export function PagePlaceholder({ title, slice }: { title: string; slice: string }) {
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-16 sm:px-8">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">
        This screen is not available yet. It will be delivered with the <strong>{slice}</strong>{' '}
        slice.
      </p>
    </section>
  )
}

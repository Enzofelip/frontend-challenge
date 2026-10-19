import { cn } from '@/shared/lib/utils'

// Shimmer instead of pulse (challenge requirement). The global
// prefers-reduced-motion rule in globals.css freezes the animation.
// Callers must size the skeleton like the real content to avoid layout shift.
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded-md bg-[linear-gradient(90deg,var(--skeleton-base)_25%,var(--skeleton-highlight)_50%,var(--skeleton-base)_75%)] bg-[length:200%_100%] motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }

import { useCallback, useState, type ReactNode } from 'react'
import { AnnouncerContext, type Politeness } from './announcer-context'

/** Renders the aria-live regions once, at the root, and exposes `announce` via context. */
export function LiveAnnouncerProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Record<Politeness, string>>({
    polite: '',
    assertive: '',
  })

  const announce = useCallback((message: string, politeness: Politeness = 'polite') => {
    // Clear first so repeating the same message is announced again.
    setMessages((current) => ({ ...current, [politeness]: '' }))
    window.setTimeout(() => setMessages((current) => ({ ...current, [politeness]: message })), 50)
  }, [])

  return (
    <AnnouncerContext.Provider value={announce}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {messages.polite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {messages.assertive}
      </div>
    </AnnouncerContext.Provider>
  )
}

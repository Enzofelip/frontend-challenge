import { createContext, useContext } from 'react'

export type Politeness = 'polite' | 'assertive'
export type Announce = (message: string, politeness?: Politeness) => void

export const AnnouncerContext = createContext<Announce>(() => {})

/**
 * Screen-reader feedback for mutations and realtime changes
 * ("Preço atualizado", "Item removido do carrinho").
 */
export function useAnnounce(): Announce {
  return useContext(AnnouncerContext)
}

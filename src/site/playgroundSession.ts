import { createContext } from 'react'
import type { usePlaygroundCode } from '../hooks/usePlaygroundCode'

type Session = {
  draft: ReturnType<typeof usePlaygroundCode>
  pending: string | null
  setPending: (code: string | null) => void
}

export const PlaygroundSession = createContext<Session | null>(null)

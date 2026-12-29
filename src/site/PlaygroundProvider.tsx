import { useState } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_CODE } from '../examples'
import { usePlaygroundCode } from '../hooks/usePlaygroundCode'
import { PlaygroundSession } from './playgroundSession'

// Keep unsaved edits across in-app navigation even when storage is blocked.
export function PlaygroundProvider({ children }: { children: ReactNode }) {
  const draft = usePlaygroundCode({ key: 'trudel-playground-code', code: DEFAULT_CODE })
  const [pending, setPending] = useState<string | null>(null)
  return <PlaygroundSession.Provider value={{ draft, pending, setPending }}>{children}</PlaygroundSession.Provider>
}

import { useCallback, useLayoutEffect, useMemo, useState } from 'react'
import { ModeContext } from './useMode.js'

// Owner: Zeeshan. Placeholder: switches instantly and forgets the mode on refresh.
// TODO: remember the mode, and use the click event for the circular reveal.
export function ModeProvider({ children }) {
  const [mode, setMode] = useState('calm')

  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'calm' ? 'play' : 'calm'))
  }, [])

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])
  return <ModeContext value={value}>{children}</ModeContext>
}

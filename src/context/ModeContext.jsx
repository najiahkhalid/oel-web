import { useCallback, useLayoutEffect, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { ModeContext } from './useMode.js'

// Owner: Zeeshan. The current mode, remembered after a refresh.

export const MODE_KEY = 'oel-web.mode'

// Anything saved that is not exactly 'play' (missing, broken, old) opens Calm.
function cleanMode(saved) {
  return saved === 'play' ? 'play' : 'calm'
}

export function ModeProvider({ children }) {
  const [mode, setMode] = useLocalStorage(MODE_KEY, cleanMode)

  // index.css picks the colours from this attribute.
  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'calm' ? 'play' : 'calm'))
  }, [setMode])

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])
  return <ModeContext value={value}>{children}</ModeContext>
}

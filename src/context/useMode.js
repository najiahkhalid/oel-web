import { createContext, useContext } from 'react'

export const ModeContext = createContext(null)

// Returns { mode: 'calm' | 'play', toggleMode(event) }
export function useMode() {
  const value = useContext(ModeContext)
  if (!value) throw new Error('useMode must be used inside ModeProvider')
  return value
}

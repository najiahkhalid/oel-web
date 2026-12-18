import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { preloadPlayView } from '../play/loadPlayView.js'
import { ModeContext } from './useMode.js'

// Owner: Zeeshan. The current mode, remembered after a refresh, and the circular
// reveal that spreads the new mode out from the button that was pressed.

export const MODE_KEY = 'oel-web.mode'
const REVEAL_MS = 650

// Anything saved that is not exactly 'play' (missing, broken, old) opens Calm.
function cleanMode(saved) {
  return saved === 'play' ? 'play' : 'calm'
}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Centre of the pressed button, or the top of the screen if there is no button (keyboard shortcut, test).
function revealOrigin(event) {
  const rect = event?.currentTarget?.getBoundingClientRect?.()
  if (!rect) return { x: window.innerWidth / 2, y: 0 }
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

export function ModeProvider({ children }) {
  const [mode, setMode] = useLocalStorage(MODE_KEY, cleanMode)
  const switching = useRef(false)

  // index.css picks the colours from this attribute.
  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  const toggleMode = useCallback(
    async (event) => {
      if (switching.current) return // ignore extra clicks while a switch is running
      const next = mode === 'calm' ? 'play' : 'calm'
      // Read the position now: event.currentTarget is cleared once we await.
      const { x, y } = revealOrigin(event)

      if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
        setMode(next)
        return
      }

      switching.current = true
      try {
        // Load Play's code first, so the reveal shows the finished page instead of a blank one.
        if (next === 'play') await preloadPlayView()

        // flushSync makes React paint the new mode inside the callback, where the browser expects it.
        const transition = document.startViewTransition(() => flushSync(() => setMode(next)))
        await transition.ready

        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: REVEAL_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
        )
        await transition.finished
      } catch {
        // The transition was skipped or Play failed to preload: still switch, just without the effect.
        setMode(next)
      } finally {
        switching.current = false
      }
    },
    [mode, setMode],
  )

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])
  return <ModeContext value={value}>{children}</ModeContext>
}

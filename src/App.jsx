import { lazy, Suspense } from 'react'
import CalmView from './calm/CalmView.jsx'
import { useMode } from './context/useMode.js'
import { loadPlayView } from './play/loadPlayView.js'

// Play mode is only downloaded when it is opened, so Calm mode stays fast.
// The mode switch preloads it first, so the circular reveal never shows an empty page.
const PlayView = lazy(loadPlayView)

export default function App() {
  const { mode } = useMode()

  if (mode === 'calm') return <CalmView />

  return (
    <Suspense fallback={null}>
      <PlayView />
    </Suspense>
  )
}

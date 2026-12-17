import { lazy, Suspense } from 'react'
import CalmView from './calm/CalmView.jsx'
import { useMode } from './context/useMode.js'

// Play mode is only downloaded when it is opened, so Calm mode stays fast.
const PlayView = lazy(() => import('./play/PlayView.jsx'))

export default function App() {
  const { mode } = useMode()

  if (mode === 'calm') return <CalmView />

  return (
    <Suspense fallback={null}>
      <PlayView />
    </Suspense>
  )
}

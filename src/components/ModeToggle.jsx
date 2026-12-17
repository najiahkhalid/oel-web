import { useMode } from '../context/useMode.js'

// Owner: Zeeshan. Placeholder button.
// TODO: circular reveal, and a gentle pulse after 3 completions in Calm.
export default function ModeToggle() {
  const { mode, toggleMode } = useMode()

  return (
    <button
      type="button"
      onClick={toggleMode}
      className="min-h-11 cursor-pointer rounded-full border border-line px-4 text-sm text-ink hover:border-accent"
    >
      {mode === 'calm' ? 'Play' : 'Calm'}
    </button>
  )
}

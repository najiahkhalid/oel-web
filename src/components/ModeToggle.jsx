import { useMode } from '../context/useMode.js'
import { useTasks } from '../context/useTasks.js'

// Owner: Zeeshan. The mode button. Pressing it starts the circular reveal in ModeContext.
// After 3 completions in one Calm session it pulses gently to invite the user into Play.
// It never switches by itself.

export const NUDGE_AFTER = 3

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none">
      <path d="M10 2.5l1.6 4.4 4.4 1.6-4.4 1.6L10 14.5l-1.6-4.4L4 8.5l4.4-1.6L10 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15.5 13l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" fill="currentColor" />
    </svg>
  )
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none">
      <path d="M4 16c0-7 4.5-11 12-11 0 7.5-4 12-11 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16c2.5-3.5 5-5.5 8-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function ModeToggle() {
  const { mode, toggleMode } = useMode()
  const { sessionCompletions } = useTasks()
  const inCalm = mode === 'calm'
  const nudge = inCalm && sessionCompletions >= NUDGE_AFTER

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-label={inCalm ? 'Switch to Play mode' : 'Switch to Calm mode'}
      title={nudge ? 'Nice momentum. Your XP is waiting in Play mode.' : undefined}
      data-nudge={nudge}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        inCalm
          ? `bg-surface text-ink hover:border-accent ${nudge ? 'mode-nudge border-accent' : 'border-line'}`
          : 'border-line bg-surface/80 text-ink backdrop-blur hover:border-low'
      }`}
    >
      {inCalm ? <SparkIcon /> : <LeafIcon />}
      {inCalm ? 'Play' : 'Calm'}
    </button>
  )
}

// Owner: Bilal. Shows XP earned silently in Calm mode when Play first opens.
import { useEffect, useState } from 'react'
import { useTasks } from '../context/useTasks.js'

export default function QuietXpSummary() {
  const { stats, clearUnseenXp } = useTasks()
  // Copy unseenXp into local state before clearing it, or the message vanishes.
  const [shownXp, setShownXp] = useState(() => (stats.unseenXp > 0 ? stats.unseenXp : 0))

  useEffect(() => {
    if (stats.unseenXp > 0) clearUnseenXp()
  }, [stats.unseenXp, clearUnseenXp])

  if (shownXp <= 0) return null

  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-linear-to-r from-accent/20 via-fuchsia-500/10 to-transparent px-4 py-3 text-ink shadow-lg shadow-black/10"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none">
          <path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8L12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" fill="currentColor" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">You earned {shownXp} XP while you were focused</p>
        <p className="text-xs text-muted">It is already in your total. Play mode just turns up the volume.</p>
      </div>
      <button
        type="button"
        onClick={() => setShownXp(0)}
        aria-label="Dismiss quiet XP message"
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted transition-colors hover:bg-page/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none">
          <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

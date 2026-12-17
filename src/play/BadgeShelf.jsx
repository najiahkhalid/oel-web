// Owner: Bilal. All four badges, showing which are earned and which are locked.
import { useTasks } from '../context/useTasks.js'
import { BADGES } from '../game/gameLogic.js'

const ICONS = {
  'first-task': (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none">
      <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M18.5 16.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7Z" fill="currentColor" />
    </svg>
  ),
  'ten-tasks': (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none">
      <rect x="4.5" y="4" width="15" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 9.5l1.6 1.6L12.2 8M8 15l1.6 1.6 2.6-3.1M14 10.5h3M14 15.5h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  'three-day-streak': (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none">
      <path d="M12.6 3c1 3-.4 4.7-2 6.3-1.6 1.6-3.2 3.2-3.2 5.9a4.6 4.6 0 0 0 9.2.1c0-2.4-1.2-4.5-2.5-6-.2 1.3-.9 2.2-1.8 2.7.5-2.8 0-6.1-.7-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  'level-five': (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none">
      <path d="M4.5 17.5h15M6 17.5 4 8l4.6 3.2L12 5l3.4 6.2L20 8l-2 9.5H6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true" fill="none">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true" fill="none">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7V5.4a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function BadgeShelf() {
  const { stats } = useTasks()
  const earnedIds = Array.isArray(stats.badges) ? stats.badges : []
  const earnedCount = BADGES.filter((badge) => earnedIds.includes(badge.id)).length

  return (
    <section
      aria-labelledby="badges-heading"
      className="rounded-3xl border border-line bg-surface p-5 text-ink shadow-xl shadow-black/20"
    >
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">Trophy shelf</p>
          <h2 id="badges-heading" className="mt-1 text-xl font-bold">
            Badges
          </h2>
        </div>
        <p role="status" className="text-sm font-medium text-muted">
          {earnedCount} of {BADGES.length} earned
        </p>
      </header>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {BADGES.map((badge) => {
          const earned = earnedIds.includes(badge.id)
          return (
            <li
              key={badge.id}
              data-earned={earned}
              className={`flex flex-col gap-2 rounded-2xl border p-3 transition-colors ${
                earned
                  ? 'border-accent/50 bg-linear-to-br from-accent/25 via-fuchsia-500/15 to-cyan-400/10 shadow-[0_0_24px_-6px_var(--accent)]'
                  : 'border-dashed border-line bg-page/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  aria-hidden="true"
                  className={`grid size-10 place-items-center rounded-xl ${
                    earned ? 'bg-accent/25 text-accent' : 'bg-page text-muted opacity-70'
                  }`}
                >
                  {ICONS[badge.id]}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    earned ? 'bg-accent/20 text-accent' : 'bg-page text-muted'
                  }`}
                >
                  {earned ? <CheckIcon /> : <LockIcon />}
                  {earned ? 'Earned' : 'Locked'}
                </span>
              </div>
              <div>
                <h3 className={`text-sm font-semibold ${earned ? 'text-ink' : 'text-muted'}`}>{badge.label}</h3>
                <p className="mt-0.5 text-xs text-muted">{badge.description}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

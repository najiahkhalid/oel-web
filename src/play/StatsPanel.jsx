// Owner: Bilal. XP bar, level and streak for Play mode.
import { useTasks } from '../context/useTasks.js'
import { XP_PER_LEVEL, getDisplayStreak, getLevel } from '../game/gameLogic.js'

function FlameIcon({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path
        d="M10.6 2.4c.8 2.5-.3 3.9-1.6 5.2C7.6 9 6.2 10.4 6.2 12.6a4.7 4.7 0 0 0 9.4.2c0-2.2-1.2-4-2.3-5.3-.2 1-.8 1.7-1.5 2.1.4-2.3-.1-5-1.2-7.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckIcon({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path d="M4.5 10.5 8 14l7.5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function StatsPanel() {
  const { stats } = useTasks()
  const { level, progress } = getLevel(stats.xp)
  const percent = Math.round(progress * 100)
  const xpIntoLevel = stats.xp % XP_PER_LEVEL
  const xpToNext = XP_PER_LEVEL - xpIntoLevel
  const streak = getDisplayStreak(stats)

  return (
    <section
      aria-labelledby="stats-heading"
      className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 text-ink shadow-xl shadow-black/20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-12 size-48 rounded-full bg-accent/20 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">Your progress</p>
            <h2 id="stats-heading" className="mt-1 text-xl font-bold">
              Level {level}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-sm font-semibold text-accent">
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none">
              <path d="M10 2.5 12 7.8l5.5.4-4.2 3.6 1.3 5.4L10 14.3l-4.6 2.9 1.3-5.4-4.2-3.6 5.5-.4L10 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            {stats.xp} XP
          </span>
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold text-ink">Level {level}</span>
          <span id="xp-to-next" className="text-muted">
            {xpToNext} XP to level {level + 1}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progress to next level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}% to level ${level + 1}`}
          className="mt-2 h-3 overflow-hidden rounded-full bg-page ring-1 ring-line"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-accent via-fuchsia-400 to-cyan-300 transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <dl className="relative mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-line bg-page/60 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <FlameIcon className="size-4 text-accent" />
              Streak
            </dt>
            <dd className="mt-1 text-xl font-bold text-ink">
              {streak} <span className="text-sm font-medium text-muted">{streak === 1 ? 'day' : 'days'}</span>
            </dd>
          </div>
          <div className="rounded-2xl border border-line bg-page/60 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <CheckIcon className="size-4 text-accent" />
              Completed
            </dt>
            <dd className="mt-1 text-xl font-bold text-ink">
              {stats.completedTotal} <span className="text-sm font-medium text-muted">{stats.completedTotal === 1 ? 'task' : 'tasks'}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

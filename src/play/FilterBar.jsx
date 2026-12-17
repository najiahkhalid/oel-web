// Owner: Zeeshan. All / active / done filters for the quest list.
import { FILTERS } from './filters.js'

export default function FilterBar({ tasks, value, onChange }) {
  return (
    <div role="group" aria-label="Filter quests" className="flex gap-1 rounded-2xl border border-line bg-page/60 p-1">
      {FILTERS.map((filter) => {
        const selected = value === filter.id
        const count = tasks.filter(filter.test).length
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(filter.id)}
            className={`inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none ${
              selected ? 'play-gradient text-on-accent shadow-[0_0_16px_-4px_var(--accent)]' : 'text-muted hover:text-ink'
            }`}
          >
            {filter.label}
            <span
              className={`rounded-full px-1.5 text-xs tabular-nums ${selected ? 'bg-on-accent/15' : 'bg-line/70'}`}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

import { useState } from 'react'
import { MAX_TITLE_LENGTH } from '../context/taskData.js'
import { useTasks } from '../context/useTasks.js'
import { xpForPriority } from '../game/gameLogic.js'
import { PRIORITY_LABELS, PRIORITY_ORDER, priorityStyles } from './priority.js'

// Owner: Zeeshan. Add a quest and choose how much it is worth.
export default function PlayAddTask() {
  const { addTask } = useTasks()
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) return
    addTask(title, priority)
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2 rounded-2xl border border-line bg-page/70 py-1.5 pr-1.5 pl-4 transition-shadow focus-within:border-accent focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_30%,transparent)]">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={MAX_TITLE_LENGTH}
          placeholder="Add a quest"
          aria-label="New quest"
          autoComplete="off"
          enterKeyHint="done"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label="Add quest"
          className="play-gradient grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-on-accent shadow-[0_0_18px_-4px_var(--accent)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Priority</legend>
        <span aria-hidden="true" className="mr-1 text-xs font-semibold tracking-[0.18em] text-muted uppercase">
          Priority
        </span>
        {PRIORITY_ORDER.map((value) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name="new-quest-priority"
              value={value}
              checked={priority === value}
              onChange={() => setPriority(value)}
              className="peer sr-only"
            />
            <span
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                priority === value ? priorityStyles[value].selected : 'border-line text-muted hover:text-ink'
              }`}
            >
              <span aria-hidden="true" className={`size-2 rounded-full ${priorityStyles[value].dot}`} />
              {PRIORITY_LABELS[value]}
              <span className="text-xs font-medium opacity-80">{xpForPriority(value)} XP</span>
            </span>
          </label>
        ))}
      </fieldset>
    </form>
  )
}

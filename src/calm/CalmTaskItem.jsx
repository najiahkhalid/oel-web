import { useEffect, useRef, useState } from 'react'
import { MAX_TITLE_LENGTH } from '../context/taskData.js'

const focusRing =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'

export default function CalmTaskItem({ task, onToggle, onEdit, onDelete }) {
  const [draft, setDraft] = useState(null) // null means "not editing"
  const titleRef = useRef(null)
  const returnFocus = useRef(false)
  const editing = draft !== null

  // After Enter or Escape, put keyboard focus back on the title.
  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false
      titleRef.current?.focus()
    }
  }, [editing])

  function save() {
    if (!editing) return
    if (draft.trim() !== task.title) onEdit(task.id, { title: draft })
    setDraft(null)
  }

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault() // otherwise this key press also clicks the title and reopens editing
      returnFocus.current = true
      save()
    } else if (event.key === 'Escape') {
      returnFocus.current = true
      setDraft(null)
    }
  }

  return (
    <li className="group flex items-start border-b border-line py-1">
      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
          aria-label={task.title}
          className="peer sr-only"
        />
        <span className="grid size-6 place-items-center rounded-full border-2 border-muted text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path
              d="M5 10.5l3.5 3.5L15 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </label>

      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
          maxLength={MAX_TITLE_LENGTH}
          aria-label="Edit task"
          className="min-h-11 min-w-0 flex-1 rounded-lg bg-surface px-2 text-base outline-2 outline-accent"
        />
      ) : (
        <button
          ref={titleRef}
          type="button"
          onClick={() => setDraft(task.title)}
          aria-label={`Edit ${task.title}`}
          className={`min-h-11 min-w-0 flex-1 cursor-text rounded-lg px-2 py-2.5 text-left text-base wrap-anywhere transition-colors ${focusRing} ${
            task.done ? 'text-muted line-through' : ''
          }`}
        >
          {task.title}
        </button>
      )}

      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete ${task.title}`}
        className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition-opacity hover:text-ink focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100 ${focusRing}`}
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
          <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  )
}

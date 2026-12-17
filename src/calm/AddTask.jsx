import { useState } from 'react'
import { MAX_TITLE_LENGTH } from '../context/taskData.js'
import { useTasks } from '../context/useTasks.js'

export default function AddTask() {
  const { addTask } = useTasks()
  const [title, setTitle] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) return
    addTask(title)
    setTitle('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-2xl border border-line bg-surface py-1.5 pr-1.5 pl-4 focus-within:border-accent"
    >
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={MAX_TITLE_LENGTH}
        placeholder="Add a task"
        aria-label="New task"
        autoComplete="off"
        enterKeyHint="done"
        className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        aria-label="Add task"
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-accent text-on-accent hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </form>
  )
}

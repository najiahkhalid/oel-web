import { useRef } from 'react'
import ModeToggle from '../components/ModeToggle.jsx'
import { useTasks } from '../context/useTasks.js'
import AddTask from './AddTask.jsx'
import CalmTaskItem from './CalmTaskItem.jsx'

function getSummary(tasks) {
  if (tasks.length === 0) return 'Nothing to do yet'
  const left = tasks.filter((task) => !task.done).length
  return left === 0 ? 'All done' : `${left} left`
}

export default function CalmView() {
  const { tasks, toggleTask, editTask, deleteTask } = useTasks()
  const headingRef = useRef(null)

  function handleDelete(id) {
    deleteTask(id)
    headingRef.current?.focus() // the focused button is about to disappear
  }

  return (
    <main className="mx-auto min-h-dvh max-w-xl px-5 py-8 sm:py-16">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
            Tasks
          </h1>
          <p role="status" className="text-sm text-muted">
            {getSummary(tasks)}
          </p>
        </div>
        <ModeToggle />
      </header>

      <AddTask />

      {tasks.length === 0 ? (
        <p className="mt-16 text-center text-muted">Start with one small thing.</p>
      ) : (
        <ul className="mt-6">
          {tasks.map((task) => (
            <CalmTaskItem
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onEdit={editTask}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

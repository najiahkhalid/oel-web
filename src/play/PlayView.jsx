import { useRef } from 'react'
import ModeToggle from '../components/ModeToggle.jsx'
import { useTasks } from '../context/useTasks.js'
import BadgeShelf from './BadgeShelf.jsx'
import Celebration from './Celebration.jsx'
import PlayAddTask from './PlayAddTask.jsx'
import PlayTaskItem from './PlayTaskItem.jsx'
import QuietXpSummary from './QuietXpSummary.jsx'
import StatsPanel from './StatsPanel.jsx'

// Owner: Zeeshan. Play mode: the same tasks as Calm, with the game layer turned up.

function getSummary(tasks) {
  if (tasks.length === 0) return 'No quests yet'
  const left = tasks.filter((task) => !task.done).length
  if (left === 0) return 'Every quest cleared'
  return `${left} ${left === 1 ? 'quest' : 'quests'} to go`
}

export default function PlayView() {
  const { tasks, toggleTask, editTask, deleteTask } = useTasks()
  const questsHeadingRef = useRef(null)

  function handleDelete(id) {
    deleteTask(id)
    questsHeadingRef.current?.focus() // the focused button is about to disappear
  }

  return (
    <div className="play-backdrop min-h-dvh">
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.22em] text-accent uppercase">Play mode</p>
            <h1 className="play-gradient-text text-3xl font-black tracking-tight sm:text-4xl">Quest board</h1>
          </div>
          <ModeToggle />
        </header>

        <QuietXpSummary />
        <StatsPanel />

        <section
          aria-labelledby="quests-heading"
          className="space-y-4 rounded-3xl border border-line bg-surface/85 p-4 shadow-xl shadow-black/20 backdrop-blur sm:p-5"
        >
          <header className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">Today</p>
              <h2 ref={questsHeadingRef} id="quests-heading" tabIndex={-1} className="mt-1 text-xl font-bold text-ink outline-none">
                Quests
              </h2>
            </div>
            <p role="status" className="text-sm font-medium text-muted">
              {getSummary(tasks)}
            </p>
          </header>

          <PlayAddTask />

          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line px-4 py-10 text-center">
              <p className="font-semibold text-ink">Your quest log is empty</p>
              <p className="mt-1 text-sm text-muted">Add a quest above. High priority quests are worth 30 XP.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {tasks.map((task) => (
                <PlayTaskItem key={task.id} task={task} onToggle={toggleTask} onEdit={editTask} onDelete={handleDelete} />
              ))}
            </ul>
          )}
        </section>

        <BadgeShelf />
        <Celebration />
      </main>
    </div>
  )
}

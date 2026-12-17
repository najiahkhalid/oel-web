import { TaskContext } from './useTasks.js'

// Owner: Najiah. Placeholder with the agreed shape; the real one is on feature/calm-core.
const placeholder = {
  tasks: [],
  stats: {
    xp: 0,
    completedTotal: 0,
    streak: 0,
    lastCompletedDate: null,
    badges: [],
    unseenXp: 0,
  },
  sessionCompletions: 0,
  addTask() {},
  editTask() {},
  toggleTask() {},
  deleteTask() {},
  clearUnseenXp() {},
}

export function TaskProvider({ children }) {
  return <TaskContext value={placeholder}>{children}</TaskContext>
}

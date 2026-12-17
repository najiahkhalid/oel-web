import { createContext, useContext } from 'react'

export const TaskContext = createContext(null)

// Returns { tasks, stats, sessionCompletions, addTask(title, priority),
//   editTask(id, changes), toggleTask(id), deleteTask(id), clearUnseenXp() }
export function useTasks() {
  const value = useContext(TaskContext)
  if (!value) throw new Error('useTasks must be used inside TaskProvider')
  return value
}

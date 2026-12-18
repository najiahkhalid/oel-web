import { useMemo, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import * as taskData from './taskData.js'
import { useMode } from './useMode.js'
import { TaskContext } from './useTasks.js'

const STORAGE_KEY = 'oel-web.tasks'

export function TaskProvider({ children }) {
  const { mode } = useMode()
  const [data, setData] = useLocalStorage(STORAGE_KEY, taskData.cleanData)
  const [sessionCompletions, setSessionCompletions] = useState(0)
  const [countedMode, setCountedMode] = useState(mode)

  // Each visit to Calm starts a new count.
  if (mode !== countedMode) {
    setCountedMode(mode)
    setSessionCompletions(0)
  }

  const value = useMemo(
    () => ({
      tasks: data.tasks,
      stats: data.stats,
      sessionCompletions, // first-time completions during this visit to Calm

      addTask(title, priority) {
        const task = taskData.createTask(title, priority, Date.now())
        setData((current) => taskData.addTask(current, task))
      },
      editTask(id, changes) {
        setData((current) => taskData.editTask(current, id, changes))
      },
      toggleTask(id) {
        const now = Date.now()
        const task = data.tasks.find((item) => item.id === id)
        if (mode === 'calm' && task && !task.done && !task.xpAwarded) {
          setSessionCompletions((count) => count + 1)
        }
        setData((current) => taskData.toggleTask(current, id, now, mode))
      },
      deleteTask(id) {
        setData((current) => taskData.deleteTask(current, id))
      },
      clearUnseenXp() {
        setData(taskData.clearUnseenXp)
      },
    }),
    [data, mode, sessionCompletions, setData],
  )

  return <TaskContext value={value}>{children}</TaskContext>
}

// Owner: Bilal. Confetti when a task is completed while Play mode is open.
import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import { useTasks } from '../context/useTasks.js'

const COLORS = ['#ff5fa2', '#c084fc', '#5eead4', '#fde047', '#ffffff']

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function burst() {
  const shared = {
    colors: COLORS,
    disableForReducedMotion: true,
    zIndex: 70,
  }
  confetti({ ...shared, particleCount: 45, spread: 70, startVelocity: 42, origin: { x: 0.5, y: 0.65 } })
  confetti({ ...shared, particleCount: 25, angle: 60, spread: 55, origin: { x: 0, y: 0.75 } })
  confetti({ ...shared, particleCount: 25, angle: 120, spread: 55, origin: { x: 1, y: 0.75 } })
}

export default function Celebration() {
  const { stats } = useTasks()
  const lastSeen = useRef(stats.completedTotal ?? 0)

  useEffect(() => {
    const total = stats.completedTotal ?? 0
    const previous = lastSeen.current
    lastSeen.current = total

    // Only celebrate a fresh completion, never the first render of Play mode.
    if (total > previous && !prefersReducedMotion()) burst()
  }, [stats.completedTotal])

  return null
}

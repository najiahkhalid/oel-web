import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { MAX_TITLE_LENGTH } from '../context/taskData.js'
import { xpForPriority } from '../game/gameLogic.js'
import { PRIORITY_LABELS, nextPriority, priorityStyles } from './priority.js'

// Owner: Zeeshan. One quest row: complete, edit, delete, change priority, see its XP.

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true" fill="none">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7V5.4a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

// `ref` is passed through so AnimatePresence can measure the row as it leaves.
export default function PlayTaskItem({ ref, task, onToggle, onEdit, onDelete }) {
  const [draft, setDraft] = useState(null) // null means "not editing"
  const [reward, setReward] = useState(null) // the "+XP" that floats up on a first completion
  const editButtonRef = useRef(null)
  const returnFocus = useRef(false)
  const editing = draft !== null
  const xp = xpForPriority(task.priority)
  // Once XP has been paid the priority is fixed; changing it would misreport what was earned.
  const locked = task.xpAwarded

  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false
      editButtonRef.current?.focus()
    }
  }, [editing])

  function handleToggle() {
    if (!task.done && !task.xpAwarded) setReward(Date.now())
    onToggle(task.id)
  }

  function startEditing() {
    setDraft(task.title)
  }

  function save() {
    if (!editing) return
    if (draft.trim() && draft.trim() !== task.title) onEdit(task.id, { title: draft })
    setDraft(null)
  }

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      returnFocus.current = true
      save()
    } else if (event.key === 'Escape') {
      returnFocus.current = true
      setDraft(null)
    }
  }

  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: -12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 48, scale: 0.95, transition: { duration: 0.22 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      data-done={task.done}
      className={`group relative flex items-start gap-2 overflow-hidden rounded-2xl border p-2 pr-1 transition-colors ${
        task.done ? 'border-line/60 bg-page/40' : 'border-line bg-page/70 hover:border-accent/50'
      }`}
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${priorityStyles[task.priority].dot} ${task.done ? 'opacity-40' : ''}`} />

      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          checked={task.done}
          onChange={handleToggle}
          aria-label={task.title}
          className="peer sr-only"
        />
        <motion.span
          animate={{ scale: task.done ? [1, 1.3, 1] : 1, rotate: task.done ? [0, -8, 0] : 0 }}
          transition={{ duration: 0.35 }}
          className="grid size-7 place-items-center rounded-lg border-2 border-muted text-transparent transition-colors peer-checked:border-transparent peer-checked:bg-linear-to-br peer-checked:from-cyan-300 peer-checked:to-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M5 10.5l3.5 3.5L15 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </label>

      <div className="min-w-0 flex-1 py-1">
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={save}
            onKeyDown={handleKeyDown}
            maxLength={MAX_TITLE_LENGTH}
            aria-label="Edit quest"
            className="min-h-9 w-full rounded-lg bg-surface px-2 text-base text-ink outline-2 outline-accent"
          />
        ) : (
          <p
            onDoubleClick={startEditing}
            className={`px-2 py-1.5 text-base wrap-anywhere ${task.done ? 'text-muted line-through decoration-accent decoration-2' : 'text-ink'}`}
          >
            {task.title}
          </p>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-1.5 px-2">
          {locked ? (
            <span
              className={`inline-flex min-h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold opacity-85 ${priorityStyles[task.priority].chip}`}
              title="Priority is fixed once XP has been earned"
            >
              <LockIcon />
              {PRIORITY_LABELS[task.priority]}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onEdit(task.id, { priority: nextPriority(task.priority) })}
              aria-label={`Priority ${PRIORITY_LABELS[task.priority].toLowerCase()}. Change priority of ${task.title}`}
              className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-transform hover:scale-105 motion-reduce:transition-none ${priorityStyles[task.priority].chip} ${focusRing}`}
            >
              <span aria-hidden="true" className={`size-1.5 rounded-full ${priorityStyles[task.priority].dot}`} />
              {PRIORITY_LABELS[task.priority]}
              <svg viewBox="0 0 12 12" className="size-3 opacity-70" aria-hidden="true" fill="none">
                <path d="M3 7.5 6 4.5l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <span className={`text-xs font-semibold ${locked ? 'text-muted' : 'text-medium'}`}>
            {locked ? `${xp} XP earned` : `+${xp} XP`}
          </span>
        </div>
      </div>

      <div className="flex shrink-0">
        <button
          ref={editButtonRef}
          type="button"
          onClick={startEditing}
          aria-label={`Edit ${task.title}`}
          className={`grid size-11 cursor-pointer place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-ink ${focusRing}`}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none">
            <path d="M12.5 4.5l3 3L8 15H5v-3l7.5-7.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          className={`grid size-11 cursor-pointer place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-high ${focusRing}`}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {reward && (
          <motion.span
            key={reward}
            aria-hidden="true"
            initial={{ opacity: 0, y: 6, scale: 0.8 }}
            animate={{ opacity: [0, 1, 1, 0], y: -34, scale: 1.1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            onAnimationComplete={() => setReward(null)}
            className="pointer-events-none absolute right-24 bottom-3 rounded-full bg-medium px-2.5 py-0.5 text-sm font-black text-on-accent shadow-[0_0_18px_-2px_var(--medium)]"
          >
            +{xp} XP
          </motion.span>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

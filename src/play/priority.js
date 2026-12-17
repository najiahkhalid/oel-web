// Owner: Zeeshan. Shared names and colours for the three priorities in Play mode.

export const PRIORITY_ORDER = ['low', 'medium', 'high']

export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' }

// Full class names (not built from parts) so Tailwind can find them.
export const priorityStyles = {
  low: {
    dot: 'bg-low',
    chip: 'border-low/40 bg-low/10 text-low',
    selected: 'border-low bg-low/15 text-low',
  },
  medium: {
    dot: 'bg-medium',
    chip: 'border-medium/40 bg-medium/10 text-medium',
    selected: 'border-medium bg-medium/15 text-medium',
  },
  high: {
    dot: 'bg-high',
    chip: 'border-high/40 bg-high/10 text-high',
    selected: 'border-high bg-high/15 text-high',
  },
}

export function nextPriority(priority) {
  const index = PRIORITY_ORDER.indexOf(priority)
  return PRIORITY_ORDER[(index + 1) % PRIORITY_ORDER.length]
}

// Owner: Zeeshan. The quest list filters, kept apart from the component so they can be tested.

export const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'active', label: 'Active', test: (task) => !task.done },
  { id: 'done', label: 'Done', test: (task) => task.done },
]

export function filterTasks(tasks, filterId) {
  const filter = FILTERS.find((item) => item.id === filterId) ?? FILTERS[0]
  return tasks.filter(filter.test)
}

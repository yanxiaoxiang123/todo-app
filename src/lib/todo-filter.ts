import type { Todo, TodoFilter, SortOption } from '@/types/todo'
import { isOverdue } from './date'

function isSameDate(value: Date, other: Date): boolean {
  return value.getFullYear() === other.getFullYear()
    && value.getMonth() === other.getMonth()
    && value.getDate() === other.getDate()
}

function startOfWeek(value: Date): Date {
  const date = new Date(value)
  const day = date.getDay()
  const diff = (day === 0 ? -6 : 1) - day
  date.setDate(date.getDate() + diff)
  date.setHours(0, 0, 0, 0)
  return date
}

function endOfWeek(value: Date): Date {
  const date = startOfWeek(value)
  date.setDate(date.getDate() + 6)
  date.setHours(23, 59, 59, 999)
  return date
}

export function filterTodos(
  todos: Todo[],
  filter: TodoFilter,
  projectId?: string,
  tag?: string
): Todo[] {
  const now = new Date()
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  const weekStart = startOfWeek(now)
  const weekEnd = endOfWeek(now)

  return todos.filter((todo) => {
    if (filter !== 'archived' && todo.archived) return false
    if (filter === 'archived' && !todo.archived) return false
    if (filter === 'pending' && todo.completed) return false
    if (filter === 'overdue' && !isOverdue(todo.dueDate, todo.completed)) return false
    if (filter === 'today' && (!todo.dueDate || !isSameDate(new Date(todo.dueDate), now))) return false
    if (filter === 'tomorrow' && (!todo.dueDate || !isSameDate(new Date(todo.dueDate), tomorrow))) return false
    if (filter === 'week' && (!todo.dueDate || new Date(todo.dueDate) < weekStart || new Date(todo.dueDate) > weekEnd)) return false
    if (projectId && todo.projectId !== projectId) return false
    if (tag && !todo.tags.includes(tag)) return false
    return true
  })
}

export function sortTodos(todos: Todo[], sort: SortOption): Todo[] {
  const cloned = [...todos]
  if (sort === 'due_asc') {
    return cloned.sort((a, b) => {
      const aTime = a.dueDate ? Date.parse(a.dueDate) : Number.MAX_SAFE_INTEGER
      const bTime = b.dueDate ? Date.parse(b.dueDate) : Number.MAX_SAFE_INTEGER
      return aTime - bTime
    })
  }
  if (sort === 'priority_desc') {
    const order = { high: 3, medium: 2, low: 1 }
    return cloned.sort((a, b) => order[b.priority] - order[a.priority])
  }
  return cloned.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

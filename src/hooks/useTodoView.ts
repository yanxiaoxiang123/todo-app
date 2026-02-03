import { useMemo } from 'react'
import { isOverdue } from '@/lib/date'
import { filterTodos, sortTodos } from '@/lib/todo-filter'
import type { SortOption, Todo, TodoFilter } from '@/types/todo'

interface TodoViewOptions {
  filter: TodoFilter
  projectId?: string
  tag?: string
  sort: SortOption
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

function isSameDate(value: Date, other: Date): boolean {
  return value.getFullYear() === other.getFullYear()
    && value.getMonth() === other.getMonth()
    && value.getDate() === other.getDate()
}

export function useTodoView(todos: Todo[], options: TodoViewOptions) {
  const { filter, projectId, tag, sort } = options

  const stats = useMemo(() => {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(now.getDate() + 1)
    const weekStart = startOfWeek(now)
    const weekEnd = endOfWeek(now)

    return {
      all: todos.length,
      pending: todos.filter((t) => !t.completed && !t.archived).length,
      overdue: todos.filter((t) => isOverdue(t.dueDate, t.completed) && !t.archived).length,
      completed: todos.filter((t) => t.completed && !t.archived).length,
      archived: todos.filter((t) => t.archived).length,
      today: todos.filter((t) => t.dueDate && isSameDate(new Date(t.dueDate), now) && !t.archived).length,
      tomorrow: todos.filter((t) => t.dueDate && isSameDate(new Date(t.dueDate), tomorrow) && !t.archived).length,
      week: todos.filter((t) => t.dueDate && new Date(t.dueDate) >= weekStart && new Date(t.dueDate) <= weekEnd && !t.archived).length,
    }
  }, [todos])

  const completionStats = useMemo(() => {
    const now = new Date()
    const weekStart = startOfWeek(now)
    const weekEnd = endOfWeek(now)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

    const completedWeek = todos.filter((todo) => {
      if (!todo.completed || !todo.updatedAt) return false
      const updated = new Date(todo.updatedAt)
      return updated >= weekStart && updated <= weekEnd
    }).length

    const completedMonth = todos.filter((todo) => {
      if (!todo.completed || !todo.updatedAt) return false
      const updated = new Date(todo.updatedAt)
      return updated >= monthStart && updated <= monthEnd
    }).length

    return { completedWeek, completedMonth }
  }, [todos])

  const filteredTodos = useMemo(() => {
    const base = filterTodos(todos, filter, projectId, tag)
    const pinned = base.filter((todo) => todo.pinned)
    const others = base.filter((todo) => !todo.pinned)
    return [...sortTodos(pinned, sort), ...sortTodos(others, sort)]
  }, [todos, filter, projectId, tag, sort])

  return {
    stats,
    completionStats,
    filteredTodos,
  }
}

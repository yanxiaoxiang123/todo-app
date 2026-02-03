export type Priority = 'high' | 'medium' | 'low'

export type TodoFilter = 'all' | 'pending' | 'overdue' | 'today' | 'tomorrow' | 'week' | 'archived'

export type SortOption = 'created_desc' | 'due_asc' | 'priority_desc'

export interface Todo {
  id: string
  title: string
  description?: string
  priority: Priority
  dueDate?: string
  projectId?: string
  tags: string[]
  pinned?: boolean
  archived?: boolean
  reminderAt?: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  color: string
  createdAt: string
}

export interface TodoStats {
  total: number
  completed: number
  pending: number
  overdue: number
  today?: number
  tomorrow?: number
  week?: number
  archived?: number
}

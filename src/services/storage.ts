import { invoke, isTauri } from '@tauri-apps/api/core'
import { t } from '@/lib/i18n'
import type { Todo, Priority } from '@/types/todo'

const STORAGE_KEY = 'todos_v1'

interface BackendTodo {
  id: string
  title: string
  description: string | null
  priority: string
  due_date: string | null
  project_id: string | null
  tags: string[]
  pinned?: boolean
  archived?: boolean
  reminder_at?: string | null
  completed: boolean
  created_at: string
  updated_at: string
}

type WarningHandler = (message: string) => void

function notifyWarning(handler: WarningHandler | undefined, message: string) {
  if (handler) handler(message)
}

function toFrontendTodo(todo: BackendTodo): Todo {
  return {
    id: todo.id,
    title: todo.title,
    description: todo.description ?? undefined,
    priority: todo.priority as Priority,
    dueDate: todo.due_date ?? undefined,
    projectId: todo.project_id ?? undefined,
    tags: todo.tags,
    pinned: todo.pinned ?? false,
    archived: todo.archived ?? false,
    reminderAt: todo.reminder_at ?? undefined,
    completed: todo.completed,
    createdAt: todo.created_at,
    updatedAt: todo.updated_at,
  }
}

function toBackendTodo(todo: Todo): BackendTodo {
  return {
    id: todo.id,
    title: todo.title,
    description: todo.description ?? null,
    priority: todo.priority,
    due_date: todo.dueDate ?? null,
    project_id: todo.projectId ?? null,
    tags: todo.tags,
    pinned: todo.pinned ?? false,
    archived: todo.archived ?? false,
    reminder_at: todo.reminderAt ?? null,
    completed: todo.completed,
    created_at: todo.createdAt,
    updated_at: todo.updatedAt,
  }
}

function parseUpdatedAt(value?: string | null): number {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

function getMaxUpdatedAt(todos: Todo[]): number {
  return todos.reduce((max, todo) => Math.max(max, parseUpdatedAt(todo.updatedAt)), 0)
}

async function getTodosRemote(): Promise<Todo[]> {
  const todos = await invoke<BackendTodo[]>('get_todos')
  return todos.map(toFrontendTodo)
}

async function saveTodosRemote(todos: Todo[]): Promise<void> {
  await invoke('save_todos', { todos: todos.map(toBackendTodo) })
}

function getTodosLocal(): Todo[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveTodosLocal(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export async function loadTodos(onWarning?: WarningHandler): Promise<Todo[]> {
  if (!isTauri()) return getTodosLocal()

  try {
    const [remoteTodos, localTodos] = await Promise.all([
      getTodosRemote(),
      Promise.resolve(getTodosLocal()),
    ])
    const remoteUpdatedAt = getMaxUpdatedAt(remoteTodos)
    const localUpdatedAt = getMaxUpdatedAt(localTodos)

    if (localUpdatedAt > remoteUpdatedAt) {
      try {
        await saveTodosRemote(localTodos)
      } catch {
        notifyWarning(onWarning, t('storageSyncFailed'))
      }
      return localTodos
    }

    if (remoteUpdatedAt > localUpdatedAt) {
      saveTodosLocal(remoteTodos)
    }

    return remoteTodos
  } catch {
    notifyWarning(onWarning, t('storageFallback'))
    return getTodosLocal()
  }
}

export async function saveTodos(todos: Todo[], onWarning?: WarningHandler): Promise<void> {
  if (!isTauri()) {
    saveTodosLocal(todos)
    return
  }

  try {
    await saveTodosRemote(todos)
    saveTodosLocal(todos)
  } catch {
    notifyWarning(onWarning, t('storageSaveFallback'))
    saveTodosLocal(todos)
  }
}

// 简化的 CRUD 操作，接收完整的 todos 数组
export function addTodoToList(todos: Todo[], todo: Todo): Todo[] {
  return [todo, ...todos]
}

export function updateTodoInList(todos: Todo[], id: string, updates: Partial<Todo>): Todo[] {
  return todos.map((todo) =>
    todo.id === id
      ? { ...todo, ...updates, updatedAt: new Date().toISOString() }
      : todo
  )
}

export function toggleTodoInList(todos: Todo[], id: string): Todo[] {
  return todos.map((todo) =>
    todo.id === id
      ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() }
      : todo
  )
}

export function deleteTodoFromList(todos: Todo[], id: string): Todo[] {
  return todos.filter((todo) => todo.id !== id)
}

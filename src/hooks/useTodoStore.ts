import { useReducer } from 'react'
import type { Todo } from '@/types/todo'

type Action =
  | { type: 'set'; todos: Todo[] }
  | { type: 'add'; todo: Todo }
  | { type: 'update'; id: string; updates: Partial<Todo> }
  | { type: 'toggle'; id: string }
  | { type: 'delete'; id: string }

function todoReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case 'set':
      return action.todos
    case 'add':
      return [action.todo, ...state]
    case 'update':
      return state.map((todo) => (
        todo.id === action.id
          ? { ...todo, ...action.updates, updatedAt: new Date().toISOString() }
          : todo
      ))
    case 'toggle':
      return state.map((todo) => (
        todo.id === action.id
          ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() }
          : todo
      ))
    case 'delete':
      return state.filter((todo) => todo.id !== action.id)
    default:
      return state
  }
}

export function useTodoStore() {
  const [todos, dispatch] = useReducer(todoReducer, [])

  return {
    todos,
    setTodos: (next: Todo[]) => dispatch({ type: 'set', todos: next }),
    addTodoLocal: (todo: Todo) => dispatch({ type: 'add', todo }),
    updateTodoLocal: (id: string, updates: Partial<Todo>) => dispatch({ type: 'update', id, updates }),
    toggleTodoLocal: (id: string) => dispatch({ type: 'toggle', id }),
    deleteTodoLocal: (id: string) => dispatch({ type: 'delete', id }),
  }
}

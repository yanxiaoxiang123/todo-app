import { memo, useMemo } from 'react'
import type { Todo, TodoFilter } from '@/types/todo'
import { TodoItem } from './TodoItem'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/i18n'

interface TodoListProps {
  todos: Todo[]
  filter: TodoFilter
  showCompleted?: boolean
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (todo: Todo) => void
  onPin: (id: string, pinned: boolean) => void
  onArchive: (id: string, archived: boolean) => void
  onNewTodo: () => void
  projectNames: Map<string, string>
}

function TodoListInner({
  todos,
  filter,
  showCompleted = true,
  onToggle,
  onDelete,
  onEdit,
  onPin,
  onArchive,
  onNewTodo,
  projectNames,
}: TodoListProps) {
  const { activeTodos, completedTodos } = useMemo(() => {
    const active: Todo[] = []
    const completed: Todo[] = []
    for (const todo of todos) {
      if (todo.completed) {
        completed.push(todo)
      } else {
        active.push(todo)
      }
    }
    return { activeTodos: active, completedTodos: completed }
  }, [todos])

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
        <p className="text-sm">
          {filter === 'all' && t('emptyAll')}
          {filter === 'pending' && t('emptyPending')}
          {filter === 'overdue' && t('emptyOverdue')}
          {filter === 'today' && t('emptyToday')}
          {filter === 'tomorrow' && t('emptyTomorrow')}
          {filter === 'week' && t('emptyWeek')}
          {filter === 'archived' && t('emptyArchived')}
        </p>
        <Button
          onClick={onNewTodo}
          className="h-8 text-xs bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900"
        >
          {t('newTodo')}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {activeTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          onPin={onPin}
          onArchive={onArchive}
          projectName={projectNames.get(todo.projectId ?? '')}
        />
      ))}

      {showCompleted && completedTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          onPin={onPin}
          onArchive={onArchive}
          projectName={projectNames.get(todo.projectId ?? '')}
        />
      ))}
    </div>
  )
}

export const TodoList = memo(TodoListInner)

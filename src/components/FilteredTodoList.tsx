import { memo } from 'react'
import type { Todo, TodoFilter } from '@/types/todo'
import { TodoList } from './TodoList'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/i18n'

interface FilteredTodoListProps {
  todos: Todo[]
  filter: TodoFilter
  showCompleted: boolean
  onShowCompletedChange: (show: boolean) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (todo: Todo) => void
  onPin: (id: string, pinned: boolean) => void
  onArchive: (id: string, archived: boolean) => void
  onNewTodo: () => void
  projectNames: Map<string, string>
}

function FilteredTodoListInner({
  todos,
  filter,
  showCompleted,
  onShowCompletedChange,
  onToggle,
  onDelete,
  onEdit,
  onPin,
  onArchive,
  onNewTodo,
  projectNames,
}: FilteredTodoListProps) {
  const activeTodos = todos.filter((todo) => !todo.completed)
  const completedTodos = todos.filter((todo) => todo.completed)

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
    <>
      <TodoList
        todos={activeTodos}
        filter={filter}
        onToggle={onToggle}
        onDelete={onDelete}
        onEdit={onEdit}
        onPin={onPin}
        onArchive={onArchive}
        onNewTodo={onNewTodo}
        projectNames={projectNames}
      />

      {completedTodos.length > 0 && (
        <>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onShowCompletedChange(!showCompleted)}
              className="text-[11px] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showCompleted ? t('hideCompleted') : t('showCompleted')} ({completedTodos.length})
            </button>
          </div>

          {showCompleted && (
            <TodoList
              todos={completedTodos}
              filter={filter}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
              onPin={onPin}
              onArchive={onArchive}
              onNewTodo={onNewTodo}
              projectNames={projectNames}
            />
          )}
        </>
      )}
    </>
  )
}

export const FilteredTodoList = memo(FilteredTodoListInner)

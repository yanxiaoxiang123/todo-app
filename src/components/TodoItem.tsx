import { memo, useState } from 'react'
import { Calendar, Trash2, Edit2, Check, Pin, Archive } from 'lucide-react'
import { formatDueDate, isOverdue } from '@/lib/date'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Todo, Priority } from '@/types/todo'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (todo: Todo) => void
  onPin: (id: string, pinned: boolean) => void
  onArchive: (id: string, archived: boolean) => void
  projectName?: string
}

const priorityConfig: Record<Priority, { color: string; label: string }> = {
  high: { color: 'text-red-600 dark:text-red-400', label: t('priorityHighShort') },
  medium: { color: 'text-amber-600 dark:text-amber-400', label: t('priorityMediumShort') },
  low: { color: 'text-emerald-600 dark:text-emerald-400', label: t('priorityLowShort') },
}

function TodoItemInner({ todo, onToggle, onDelete, onEdit, onPin, onArchive, projectName }: TodoItemProps) {
  const [isHovered, setIsHovered] = useState(false)
  const overdue = isOverdue(todo.dueDate, todo.completed)

  const priority = priorityConfig[todo.priority]

  return (
    <div
      className={cn(
        'group bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 transition-colors',
        'hover:border-slate-300 dark:hover:border-slate-700',
        todo.completed && 'opacity-50'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-2.5">
        <button
          onClick={() => onToggle(todo.id)}
          className={cn(
            'relative flex-shrink-0 w-4 h-4 rounded border transition-colors',
            todo.completed
              ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100'
              : 'border-slate-300 dark:border-slate-600 hover:border-slate-400'
          )}
        >
          {todo.completed && (
            <Check className="h-3 w-3 text-white dark:text-slate-900 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          )}
        </button>

        <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                'text-xs font-medium text-slate-900 dark:text-slate-100 truncate cursor-pointer',
                todo.completed && 'line-through text-slate-500 dark:text-slate-500'
              )}
              onClick={() => onEdit(todo)}
            >
              {todo.title}
            </h3>

            <div className={cn(
              'flex items-center gap-1 flex-shrink-0',
              isHovered ? 'opacity-100' : 'opacity-0',
              'transition-opacity'
            )}>
              <button
                onClick={() => onPin(todo.id, !todo.pinned)}
                className="p-1 rounded text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                aria-label={todo.pinned ? t('unpinned') : t('pinned')}
              >
                <Pin className={cn('h-3 w-3', todo.pinned && 'text-amber-500')} />
              </button>
              <button
                onClick={() => onArchive(todo.id, !todo.archived)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label={todo.archived ? t('unarchive') : t('archive')}
              >
                <Archive className="h-3 w-3" />
              </button>
              <button
                onClick={() => onEdit(todo)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Edit2 className="h-3 w-3" />
              </button>
              <button
                onClick={() => onDelete(todo.id)}
                className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            {todo.dueDate && (
              <span className={cn(
                'flex items-center gap-1 text-[11px]',
                overdue
                  ? 'text-red-500'
                  : 'text-slate-400 dark:text-slate-500'
              )}>
                <Calendar className="h-3 w-3" />
                {formatDueDate(todo.dueDate)}
              </span>
            )}
            <span className={cn('text-[11px]', priority.color)}>
              {priority.label}
            </span>
            {projectName && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                #{projectName}
              </span>
            )}
            {todo.tags.length > 0 && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {todo.tags.map((tag) => `#${tag}`).join(' ')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const TodoItem = memo(TodoItemInner)

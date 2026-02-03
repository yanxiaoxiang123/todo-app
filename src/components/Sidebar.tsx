import { useEffect, useState } from 'react'
import { LayoutDashboard, Clock, AlertCircle, Plus, Moon, Sun, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { TodoFilter, Project } from '@/types/todo'

interface SidebarProps {
  currentFilter: TodoFilter
  onFilterChange: (filter: TodoFilter) => void
  onNewTodo: () => void
  stats: {
    all: number
    pending: number
    overdue: number
    completed: number
    archived: number
    today: number
    tomorrow: number
    week: number
  }
  projects: Project[]
  currentProjectId?: string
  onProjectChange: (projectId?: string) => void
  onCreateProject: () => void
  onDeleteProject: (projectId: string) => void
  completionStats: {
    completedWeek: number
    completedMonth: number
  }
  onClearCompleted: () => void
}

export function Sidebar({
  currentFilter,
  onFilterChange,
  onNewTodo,
  stats,
  projects,
  currentProjectId,
  onProjectChange,
  onCreateProject,
  onDeleteProject,
  completionStats,
  onClearCompleted,
}: SidebarProps) {
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = savedTheme ? savedTheme === 'dark' : prefersDark

    setDarkMode(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  const toggleTheme = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  const filters: Array<{ id: TodoFilter; label: string; icon: typeof LayoutDashboard; count: number; color?: string }> = [
    { id: 'all', label: t('filterAll'), icon: LayoutDashboard, count: stats.all },
    { id: 'pending', label: t('filterPending'), icon: Clock, count: stats.pending },
    { id: 'overdue', label: t('filterOverdue'), icon: AlertCircle, count: stats.overdue, color: 'text-red-500' },
    { id: 'today', label: t('filterToday'), icon: Clock, count: stats.today },
    { id: 'tomorrow', label: t('filterTomorrow'), icon: Clock, count: stats.tomorrow },
    { id: 'week', label: t('filterWeek'), icon: Clock, count: stats.week },
    { id: 'archived', label: t('filterArchived'), icon: LayoutDashboard, count: stats.archived },
  ]

  return (
    <aside className="w-56 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <CheckCircle2Icon className="h-4 w-4 text-slate-700 dark:text-slate-300" />
          </div>
          <h1 className="text-sm font-medium text-slate-800 dark:text-slate-100">{t('appTitle')}</h1>
        </div>
      </div>

      <div className="p-3">
        <Button
          onClick={onNewTodo}
          className="w-full h-8 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-md text-xs transition-colors"
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          {t('newTodo')}
        </Button>
      </div>

      <nav className="flex-1 px-2.5 py-2 space-y-4">
        <div className="space-y-1">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={cn(
                'w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors',
                currentFilter === filter.id
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              )}
            >
              <span className="flex items-center gap-2.5">
                <filter.icon className={cn('h-3.5 w-3.5', filter.id === 'overdue' && filter.color)} />
                {filter.label}
              </span>
              <span className={cn(
                'text-[11px]',
                currentFilter === filter.id
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'text-slate-400 dark:text-slate-500'
              )}>
                {filter.count}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between px-2.5">
            <span className="text-[11px] text-slate-500">{t('projectLabel')}</span>
            <button
              type="button"
              onClick={onCreateProject}
              className="text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {t('projectNew')}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onProjectChange(undefined)}
            className={cn(
              'w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors',
              !currentProjectId
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            )}
          >
            <span>{t('filterAll')}</span>
          </button>
          {projects.map((project) => (
            <div
              key={project.id}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs transition-colors group',
                currentProjectId === project.id
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              )}
            >
              <button
                type="button"
                onClick={() => onProjectChange(project.id)}
                className="flex items-center gap-2 flex-1"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />
                {project.name}
              </button>
              <button
                type="button"
                onClick={() => onDeleteProject(project.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 transition-all"
                aria-label={t('delete')}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </nav>

      <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="text-[11px] text-slate-500 space-y-1">
          <div className="flex items-center justify-between">
            <span>{t('statsWeek')}</span>
            <span>{completionStats.completedWeek}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>{t('statsMonth')}</span>
            <span>{completionStats.completedMonth}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClearCompleted}
          className="w-full text-[11px] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {t('clearCompleted')}
        </button>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {darkMode ? t('themeLight') : t('themeDark')}
        </button>
      </div>
    </aside>
  )
}

function CheckCircle2Icon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

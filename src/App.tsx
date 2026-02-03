import { useState, useEffect, useRef, useMemo } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Sidebar } from '@/components/Sidebar'
import { TodoForm } from '@/components/TodoForm'
import { WindowControls } from '@/components/WindowControls'
import { Header } from '@/components/Header'
import { FilteredTodoList } from '@/components/FilteredTodoList'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTodoView } from '@/hooks/useTodoView'
import { useTodoStore } from '@/hooks/useTodoStore'
import { useWindowControls } from '@/hooks/useWindowControls'
import { useWindowDrag } from '@/hooks/useWindowDrag'
import { t } from '@/lib/i18n'
import {
  loadTodos,
  saveTodos,
  addTodoToList,
  updateTodoInList,
  toggleTodoInList,
  deleteTodoFromList,
} from '@/services/storage'
import { getProjects, saveProjects, deleteProjectFromList } from '@/services/projects'
import { scheduleReminders } from '@/services/reminders'
import type { Project, SortOption, Todo, TodoFilter } from '@/types/todo'

function App() {
  const {
    todos,
    setTodos,
    addTodoLocal,
    updateTodoLocal,
    toggleTodoLocal,
    deleteTodoLocal,
  } = useTodoStore()
  const { minimize, toggleMaximize, close } = useWindowControls()
  const { startDrag } = useWindowDrag()

  const [filter, setFilter] = useState<TodoFilter>('all')
  const sortOption: SortOption = 'due_asc'
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined)
  const [quickTitle, setQuickTitle] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editTodo, setEditTodo] = useState<Todo | null>(null)
  const [storageWarning, setStorageWarning] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(true)
  const autoCollapsedRef = useRef(false)
  const warningTimeoutRef = useRef<number | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [projectFormOpen, setProjectFormOpen] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [projectColor, setProjectColor] = useState('#64748b')

  const { stats, completionStats, filteredTodos } = useTodoView(todos, {
    filter,
    projectId: selectedProjectId,
    sort: sortOption,
  })

  const projectNames = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])),
    [projects]
  )

  useEffect(() => {
    if (filter !== 'all') {
      autoCollapsedRef.current = false
      return
    }

    const completedCount = filteredTodos.filter((todo) => todo.completed).length
    if (!autoCollapsedRef.current && completedCount > 10) {
      setShowCompleted(false)
      autoCollapsedRef.current = true
    }
  }, [filter, filteredTodos])

  const handleStorageWarning = (message: string) => {
    setStorageWarning(message)
    if (warningTimeoutRef.current) {
      window.clearTimeout(warningTimeoutRef.current)
    }
    warningTimeoutRef.current = window.setTimeout(() => {
      setStorageWarning(null)
    }, 2500)
  }

  const loadTodosData = async () => {
    setTodos(await loadTodos(handleStorageWarning))
  }

  useEffect(() => {
    void loadTodosData()
  }, [])

  useEffect(() => {
    scheduleReminders(todos)
  }, [todos])

  useEffect(() => {
    void (async () => {
      setProjects(await getProjects(handleStorageWarning))
    })()
  }, [])

  useEffect(() => () => {
    if (warningTimeoutRef.current) {
      window.clearTimeout(warningTimeoutRef.current)
    }
  }, [])

  const handleCreate = async (data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => {
    const newTodo: Todo = {
      ...data,
      projectId: data.projectId ?? selectedProjectId,
      id: uuidv4(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updatedTodos = addTodoToList(todos, newTodo)
    await saveTodos(updatedTodos, handleStorageWarning)
    addTodoLocal(newTodo)
  }

  const handleUpdate = async (data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => {
    if (!editTodo) return
    const updatedTodos = updateTodoInList(todos, editTodo.id, data)
    await saveTodos(updatedTodos, handleStorageWarning)
    updateTodoLocal(editTodo.id, data)
  }

  const handleToggle = async (id: string) => {
    const updatedTodos = toggleTodoInList(todos, id)
    await saveTodos(updatedTodos, handleStorageWarning)
    toggleTodoLocal(id)
  }

  const handleDelete = async (id: string) => {
    const updatedTodos = deleteTodoFromList(todos, id)
    await saveTodos(updatedTodos, handleStorageWarning)
    deleteTodoLocal(id)
  }

  const handleEdit = (todo: Todo) => {
    setEditTodo(todo)
    setFormOpen(true)
  }

  const handleNewTodo = () => {
    setEditTodo(null)
    setFormOpen(true)
  }

  const handleQuickAdd = async () => {
    const title = quickTitle.trim()
    if (!title) return

    const newTodo: Todo = {
      id: uuidv4(),
      title,
      priority: 'medium',
      tags: [],
      projectId: selectedProjectId,
      pinned: false,
      archived: false,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const updatedTodos = addTodoToList(todos, newTodo)
    await saveTodos(updatedTodos, handleStorageWarning)
    addTodoLocal(newTodo)
    setQuickTitle('')
  }

  const handleCreateProject = async () => {
    const name = projectName.trim()
    if (!name) return
    const newProject: Project = {
      id: uuidv4(),
      name,
      color: projectColor || '#64748b',
      createdAt: new Date().toISOString(),
    }
    const next = [newProject, ...projects]
    setProjects(next)
    await saveProjects(next, handleStorageWarning)
    setProjectFormOpen(false)
    setProjectName('')
    setProjectColor('#64748b')
  }

  const handleDeleteProject = async (projectId: string) => {
    try {
      const next = deleteProjectFromList(projects, projectId)
      setProjects(next)
      await saveProjects(next, handleStorageWarning)
      if (selectedProjectId === projectId) {
        setSelectedProjectId(undefined)
      }
    } catch {
      handleStorageWarning(t('deleteFailed'))
    }
  }

  const handlePin = async (id: string, pinned: boolean) => {
    const updatedTodos = updateTodoInList(todos, id, { pinned })
    await saveTodos(updatedTodos, handleStorageWarning)
    updateTodoLocal(id, { pinned })
  }

  const handleArchive = async (id: string, archived: boolean) => {
    const updatedTodos = updateTodoInList(todos, id, { archived })
    await saveTodos(updatedTodos, handleStorageWarning)
    updateTodoLocal(id, { archived })
  }

  const handleClearCompleted = async () => {
    const remaining = todos.filter((todo) => !todo.completed || todo.archived)
    await saveTodos(remaining, handleStorageWarning)
    setTodos(remaining)
  }

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 p-2">
      <div className="relative flex h-full max-w-4xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden shadow-sm">
        <div
          className="absolute left-0 right-0 top-0 h-3"
          data-tauri-drag-region
          onMouseDown={startDrag}
        />
        <div
          className="absolute left-0 right-0 bottom-0 h-3"
          data-tauri-drag-region
          onMouseDown={startDrag}
        />
        <div className="flex flex-col w-full">
          <div
            className="flex items-center justify-between h-9 px-3 bg-slate-100/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800"
            data-tauri-drag-region
            onDoubleClick={() => void toggleMaximize()}
            onMouseDown={startDrag}
          >
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300" data-tauri-drag-region>
              <span className="font-medium">{t('appTitle')}</span>
            </div>
            <WindowControls
              onMinimize={minimize}
              onMaximize={toggleMaximize}
              onClose={close}
            />
          </div>

          <div className="flex flex-1">
            <Sidebar
              currentFilter={filter}
              onFilterChange={setFilter}
              onNewTodo={handleNewTodo}
              stats={stats}
              projects={projects}
              currentProjectId={selectedProjectId}
              onProjectChange={setSelectedProjectId}
              onCreateProject={() => setProjectFormOpen(true)}
              onDeleteProject={handleDeleteProject}
              completionStats={completionStats}
              onClearCompleted={() => void handleClearCompleted()}
            />

            <main className="flex-1 flex flex-col overflow-hidden">
              <Header
                filter={filter}
                quickTitle={quickTitle}
                onQuickTitleChange={setQuickTitle}
                onQuickAdd={handleQuickAdd}
                storageWarning={storageWarning}
                onStorageWarningClose={() => setStorageWarning(null)}
              />

              <div className="flex-1 overflow-auto p-3">
                <div className="max-w-lg mx-auto space-y-2">
                  <FilteredTodoList
                    todos={filter === 'all' ? todos : filteredTodos}
                    filter={filter}
                    showCompleted={showCompleted}
                    onShowCompletedChange={setShowCompleted}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onPin={handlePin}
                    onArchive={handleArchive}
                    onNewTodo={handleNewTodo}
                    projectNames={projectNames}
                  />
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>

      <TodoForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditTodo(null)
        }}
        onSubmit={editTodo ? handleUpdate : handleCreate}
        editTodo={editTodo}
        projects={projects}
        onCreateProject={() => setProjectFormOpen(true)}
        defaultProjectId={selectedProjectId}
      />

      <Dialog open={projectFormOpen} onOpenChange={setProjectFormOpen}>
        <DialogContent className="sm:max-w-[320px] p-4 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">{t('projectNew')}</h2>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-600 dark:text-slate-400">{t('projectNamePlaceholder')}</label>
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-600 dark:text-slate-400">{t('projectColorPlaceholder')}</label>
              <Input
                type="color"
                value={projectColor}
                onChange={(e) => setProjectColor(e.target.value)}
                className="h-8"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 h-8 text-xs"
                onClick={() => setProjectFormOpen(false)}
              >
                {t('cancel')}
              </Button>
              <Button
                className="flex-1 h-8 text-xs bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                onClick={() => void handleCreateProject()}
              >
                {t('create')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App

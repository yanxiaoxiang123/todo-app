import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Todo, Priority } from '@/types/todo'

interface TodoFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => void
  editTodo?: Todo | null
  projects: { id: string; name: string; color: string }[]
  onCreateProject: () => void
  defaultProjectId?: string
}

const priorityConfig: Record<Priority, { value: Priority; label: string; color: string }> = {
  high: { value: 'high', label: t('priorityHigh'), color: 'text-red-500' },
  medium: { value: 'medium', label: t('priorityMedium'), color: 'text-amber-500' },
  low: { value: 'low', label: t('priorityLow'), color: 'text-emerald-500' },
}

export function TodoForm({
  open,
  onOpenChange,
  onSubmit,
  editTodo,
  projects,
  onCreateProject,
  defaultProjectId,
}: TodoFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [reminderTime, setReminderTime] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [projectId, setProjectId] = useState<string | undefined>(undefined)
  const [pinned, setPinned] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [descriptionError, setDescriptionError] = useState<string | null>(null)

  const titleTrimmed = title.trim()
  const descriptionTrimmed = description.trim()
  const isTitleValid = titleTrimmed.length > 0 && titleTrimmed.length <= 100
  const isDescriptionValid = descriptionTrimmed.length <= 500

  useEffect(() => {
    if (editTodo) {
      setTitle(editTodo.title)
      setDescription(editTodo.description || '')
      setPriority(editTodo.priority)
      setDueDate(editTodo.dueDate || '')
      setReminderTime(editTodo.reminderAt?.split('T')[1]?.slice(0, 5) || '')
      setTagsInput(editTodo.tags.join(', '))
      setProjectId(editTodo.projectId)
      setPinned(Boolean(editTodo.pinned))
    } else {
      setTitle('')
      setDescription('')
      setPriority('medium')
      setDueDate('')
      setReminderTime('')
      setTagsInput('')
      setProjectId(defaultProjectId)
      setPinned(false)
    }
    setTitleError(null)
    setDescriptionError(null)
  }, [editTodo, open, defaultProjectId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isTitleValid) {
      setTitleError(titleTrimmed.length === 0 ? t('titleRequired') : t('titleTooLong'))
      return
    }
    if (!isDescriptionValid) {
      setDescriptionError(t('descriptionTooLong'))
      return
    }

    onSubmit({
      title: titleTrimmed,
      description: descriptionTrimmed || undefined,
      priority,
      dueDate: dueDate || undefined,
      tags: tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      projectId,
      pinned,
      archived: editTodo?.archived ?? false,
      reminderAt: dueDate && reminderTime ? `${dueDate}T${reminderTime}` : undefined,
    })
    onOpenChange(false)
  }

  const handleClose = () => {
    onOpenChange(false)
  }

  const minDate = new Date().toISOString().split('T')[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[380px] p-0 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <button
          onClick={handleClose}
          className="absolute top-2.5 right-2.5 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="p-4">
          <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">
            {editTodo ? t('editTodo') : t('createTodo')}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-600 dark:text-slate-400">{t('titleLabel')}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const value = e.target.value
                  setTitle(value)
                  if (titleError && value.trim().length > 0 && value.trim().length <= 100) {
                    setTitleError(null)
                  }
                }}
                placeholder={t('titlePlaceholder')}
                className={cn(
                  'w-full h-9 px-3 rounded-md border text-sm',
                  'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                  'text-slate-900 dark:text-slate-100 placeholder:text-slate-400',
                  'focus:outline-none focus:border-slate-400'
                )}
                autoFocus
              />
              {titleError && (
                <p className="text-[11px] text-red-500">{titleError}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-600 dark:text-slate-400">{t('descriptionLabel')}</label>
              <textarea
                value={description}
                onChange={(e) => {
                  const value = e.target.value
                  setDescription(value)
                  if (descriptionError && value.trim().length <= 500) {
                    setDescriptionError(null)
                  }
                }}
                placeholder={t('descriptionPlaceholder')}
                rows={2}
                className={cn(
                  'w-full px-3 py-2 rounded-md border text-sm resize-none',
                  'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                  'text-slate-900 dark:text-slate-100 placeholder:text-slate-400',
                  'focus:outline-none focus:border-slate-400'
                )}
              />
              {descriptionError && (
                <p className="text-[11px] text-red-500">{descriptionError}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-600 dark:text-slate-400">{t('priorityLabel')}</label>
                <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                  <SelectTrigger className="h-9 text-sm border-slate-200 dark:border-slate-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(priorityConfig).map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        <span className={cn('flex items-center gap-2', p.color)}>
                          <span className={cn(
                            'w-2 h-2 rounded-full',
                            p.value === 'high' && 'bg-red-500',
                            p.value === 'medium' && 'bg-amber-500',
                            p.value === 'low' && 'bg-emerald-500'
                          )} />
                          {p.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-600 dark:text-slate-400">{t('dueDateLabel')}</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={minDate}
                  className={cn(
                    'w-full h-9 px-3 rounded-md border text-sm',
                    'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                    'text-slate-900 dark:text-slate-100',
                    'focus:outline-none focus:border-slate-400'
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-600 dark:text-slate-400">{t('remindAt')}</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className={cn(
                    'w-full h-9 px-3 rounded-md border text-sm',
                    'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                    'text-slate-900 dark:text-slate-100',
                    'focus:outline-none focus:border-slate-400'
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-600 dark:text-slate-400">{t('tagsLabel')}</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder={t('tagsPlaceholder')}
                  className={cn(
                    'w-full h-9 px-3 rounded-md border text-sm',
                    'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
                    'text-slate-900 dark:text-slate-100 placeholder:text-slate-400',
                    'focus:outline-none focus:border-slate-400'
                  )}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-600 dark:text-slate-400">{t('projectLabel')}</label>
              <div className="flex gap-2">
                <Select value={projectId ?? 'none'} onValueChange={(value) => setProjectId(value === 'none' ? undefined : value)}>
                  <SelectTrigger className="h-9 text-sm border-slate-200 dark:border-slate-700">
                    <SelectValue placeholder={t('projectPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">-</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <span className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />
                          {project.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCreateProject}
                  className="h-9 px-3 text-xs border-slate-200 dark:border-slate-700"
                >
                  {t('projectNew')}
                </Button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
              />
              {t('pinned')}
            </label>

            <div className="flex gap-2 pt-1.5">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1 h-8 text-xs border-slate-200 dark:border-slate-700"
              >
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                disabled={!isTitleValid || !isDescriptionValid}
                className="flex-1 h-8 text-xs bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 transition-colors"
              >
                {editTodo ? t('save') : t('create')}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

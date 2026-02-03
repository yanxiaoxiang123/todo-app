import { KeyboardEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Toast } from '@/components/ui/toast'
import { t } from '@/lib/i18n'
import type { TodoFilter } from '@/types/todo'

interface HeaderProps {
  filter: TodoFilter
  quickTitle: string
  onQuickTitleChange: (value: string) => void
  onQuickAdd: () => void
  storageWarning: string | null
  onStorageWarningClose: () => void
}

const filterHeadingMap: Record<TodoFilter, string> = {
  all: t('headingAll'),
  pending: t('headingPending'),
  overdue: t('headingOverdue'),
  today: t('headingToday'),
  tomorrow: t('headingTomorrow'),
  week: t('headingWeek'),
  archived: t('headingArchived'),
}

export function Header({
  filter,
  quickTitle,
  onQuickTitleChange,
  onQuickAdd,
  storageWarning,
  onStorageWarningClose,
}: HeaderProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onQuickAdd()
    }
  }

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-3">
      <div className="max-w-lg mx-auto">
        <h1 className="text-base font-medium text-slate-900 dark:text-slate-100 mb-2">
          {filterHeadingMap[filter]}
        </h1>
        <div className="mt-2 flex gap-2">
          <Input
            placeholder={t('quickAddPlaceholder')}
            value={quickTitle}
            onChange={(e) => onQuickTitleChange(e.target.value)}
            className="h-8 text-sm"
            onKeyDown={handleKeyDown}
          />
          <Button
            onClick={onQuickAdd}
            className="h-8 px-3 text-xs bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900"
          >
            {t('add')}
          </Button>
        </div>
        {storageWarning && (
          <div className="mt-2">
            <Toast message={storageWarning} onClose={onStorageWarningClose} />
          </div>
        )}
      </div>
    </header>
  )
}

import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastVariant = 'warning' | 'error' | 'success'

interface ToastProps {
  message: string
  onClose?: () => void
  variant?: ToastVariant
}

const variantStyles: Record<ToastVariant, string> = {
  warning: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200',
  error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200',
}

export function Toast({ message, onClose, variant = 'warning' }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-[11px] shadow-sm',
        variantStyles[variant]
      )}
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="close"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  )
}

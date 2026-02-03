import { Minus, Square, X } from 'lucide-react'
import { invoke } from '@tauri-apps/api/core'
import { t } from '@/lib/i18n'

interface WindowControlsProps {
  onMinimize?: () => void
  onMaximize?: () => void
  onClose?: () => void
}

export function WindowControls({
  onMinimize,
  onMaximize,
  onClose,
}: WindowControlsProps) {
  const handleMinimize = async () => {
    try {
      await invoke('window_minimize')
      onMinimize?.()
    } catch {
      // 忽略错误
    }
  }

  const handleMaximize = async () => {
    try {
      await invoke('window_toggle_maximize')
      onMaximize?.()
    } catch {
      // 忽略错误
    }
  }

  const handleClose = async () => {
    try {
      await invoke('window_close')
      onClose?.()
    } catch {
      // 忽略错误
    }
  }

  return (
    <div className="flex items-center gap-2" data-tauri-drag-region="false">
      <button
        type="button"
        onClick={() => void handleMinimize()}
        data-tauri-drag-region="false"
        className="h-6 w-6 rounded-full border-0 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 flex items-center justify-center focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        aria-label={t('minimize')}
      >
        <Minus className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => void handleMaximize()}
        data-tauri-drag-region="false"
        className="h-6 w-6 rounded-full border-0 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 flex items-center justify-center focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        aria-label={t('maximize')}
      >
        <Square className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => void handleClose()}
        data-tauri-drag-region="false"
        className="h-6 w-6 rounded-full border-0 bg-rose-500/90 text-white hover:bg-rose-600 flex items-center justify-center focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        aria-label={t('close')}
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}

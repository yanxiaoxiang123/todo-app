import { MouseEvent } from 'react'
import { invoke } from '@tauri-apps/api/core'

export function useWindowDrag() {
  const startDrag = async (event: MouseEvent<HTMLElement>) => {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('[data-tauri-drag-region="false"]')) return
    try {
      await invoke('window_start_drag')
    } catch {
      // 忽略错误
    }
  }

  return { startDrag }
}

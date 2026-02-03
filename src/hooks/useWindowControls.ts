import { invoke } from '@tauri-apps/api/core'

export function useWindowControls() {
  const minimize = async () => {
    try {
      await invoke('window_minimize')
    } catch {
      // 忽略错误
    }
  }

  const toggleMaximize = async () => {
    try {
      await invoke('window_toggle_maximize')
    } catch {
      // 忽略错误
    }
  }

  const close = async () => {
    try {
      await invoke('window_close')
    } catch {
      // 忽略错误
    }
  }

  const startDrag = async () => {
    try {
      await invoke('window_start_drag')
    } catch {
      // 忽略错误
    }
  }

  return {
    minimize,
    toggleMaximize,
    close,
    startDrag,
  }
}

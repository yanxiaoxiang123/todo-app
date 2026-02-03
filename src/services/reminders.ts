import type { Todo } from '@/types/todo'

const timers = new Map<string, number>()

function notify(title: string, body: string) {
  if (!('Notification' in window)) return

  if (Notification.permission === 'granted') {
    new Notification(title, { body })
    return
  }

  if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        new Notification(title, { body })
      }
    }).catch(() => undefined)
  }
}

function clearTimers() {
  timers.forEach((timerId) => window.clearTimeout(timerId))
  timers.clear()
}

export function scheduleReminders(todos: Todo[]) {
  clearTimers()

  const now = Date.now()

  todos.forEach((todo) => {
    if (todo.completed || todo.archived) return

    const reminderAt = todo.reminderAt
    if (!reminderAt) return

    const target = Date.parse(reminderAt)
    if (Number.isNaN(target) || target <= now) return

    const delay = target - now
    const timerId = window.setTimeout(() => {
      notify('待办提醒', todo.title)
      timers.delete(todo.id)
    }, delay)

    timers.set(todo.id, timerId)
  })
}

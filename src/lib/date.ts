export function isOverdue(dueDate?: string, completed?: boolean): boolean {
  if (!dueDate || completed) return false
  return new Date(dueDate) < new Date()
}

export function formatDueDate(dueDate: string): string {
  return new Date(dueDate).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })
}

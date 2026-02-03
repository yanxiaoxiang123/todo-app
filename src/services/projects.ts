import { invoke, isTauri } from '@tauri-apps/api/core'
import { t } from '@/lib/i18n'
import type { Project } from '@/types/todo'

const STORAGE_KEY = 'projects_v1'

interface BackendProject {
  id: string
  name: string
  color: string
  created_at: string
}

type WarningHandler = (message: string) => void

function notifyWarning(handler: WarningHandler | undefined, message: string) {
  if (handler) handler(message)
}

function getProjectsLocal(): Project[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveProjectsLocal(projects: Project[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}

function toFrontendProject(project: BackendProject): Project {
  return {
    id: project.id,
    name: project.name,
    color: project.color,
    createdAt: project.created_at,
  }
}

function toBackendProject(project: Project): BackendProject {
  return {
    id: project.id,
    name: project.name,
    color: project.color,
    created_at: project.createdAt,
  }
}

async function getProjectsRemote(): Promise<Project[]> {
  const projects = await invoke<BackendProject[]>('get_projects')
  return projects.map(toFrontendProject)
}

async function saveProjectsRemote(projects: Project[]): Promise<void> {
  await invoke('save_projects', { projects: projects.map(toBackendProject) })
}

export async function getProjects(onWarning?: WarningHandler): Promise<Project[]> {
  if (!isTauri()) return getProjectsLocal()

  try {
    const projects = await getProjectsRemote()
    saveProjectsLocal(projects)
    return projects
  } catch {
    notifyWarning(onWarning, t('storageFallback'))
    return getProjectsLocal()
  }
}

export async function saveProjects(projects: Project[], onWarning?: WarningHandler): Promise<void> {
  if (!isTauri()) {
    saveProjectsLocal(projects)
    return
  }

  try {
    await saveProjectsRemote(projects)
    saveProjectsLocal(projects)
  } catch {
    notifyWarning(onWarning, t('storageSaveFallback'))
    saveProjectsLocal(projects)
  }
}

export function deleteProjectFromList(projects: Project[], id: string): Project[] {
  return projects.filter((project) => project.id !== id)
}

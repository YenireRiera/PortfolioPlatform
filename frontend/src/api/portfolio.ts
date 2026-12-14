import { request } from './client'
import type { Paginated, Project, ProjectDetail, Technology } from '@/types/api'

export interface ProjectParams {
  featured?: boolean
  status?: 'in_progress' | 'completed'
  search?: string
  ordering?: string
  page?: number
}

export function getProjects(params: ProjectParams = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) query.set(key, String(value))
  })
  const qs = query.toString()
  return request<Paginated<Project>>(`/projects/${qs ? `?${qs}` : ''}`)
}

export const getProject = (slug: string) => request<ProjectDetail>(`/projects/${slug}/`)
export const getTechnologies = () => request<Technology[]>('/technologies/')

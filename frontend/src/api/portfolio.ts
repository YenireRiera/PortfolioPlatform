import { request } from './client'
import type { Paginated, Project, ProjectDetail, ProjectStatus, Technology } from '@/types/api'

export interface ProjectParams {
  featured?: boolean
  status?: ProjectStatus
  search?: string
  ordering?: string
  page?: number
  page_size?: number
}

export function getProjects(params: ProjectParams = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  const qs = query.toString()
  return request<Paginated<Project>>(`/projects/${qs ? `?${qs}` : ''}`)
}

export const getProject = (slug: string) => request<ProjectDetail>(`/projects/${slug}/`)
export const getTechnologies = () => request<Technology[]>('/technologies/')

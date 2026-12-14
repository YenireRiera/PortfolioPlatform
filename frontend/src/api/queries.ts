import { queryOptions } from '@tanstack/react-query'
import { getProject, getProjects, getTechnologies, type ProjectParams } from './portfolio'

export const projectsQuery = (params: ProjectParams = {}) =>
  queryOptions({
    queryKey: ['projects', 'list', params],
    queryFn: () => getProjects(params),
  })

export const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ['projects', 'detail', slug],
    queryFn: () => getProject(slug),
  })

export const technologiesQuery = queryOptions({
  queryKey: ['technologies'],
  queryFn: getTechnologies,
})

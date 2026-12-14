import { queryOptions } from '@tanstack/react-query'
import { ApiError } from './client'
import { getProject, getProjects, getTechnologies, type ProjectParams } from './portfolio'
import { getServices } from './services'

export const projectsQuery = (params: ProjectParams = {}) =>
  queryOptions({
    queryKey: ['projects', 'list', params],
    queryFn: () => getProjects(params),
  })

export const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ['projects', 'detail', slug],
    queryFn: () => getProject(slug),
    // Un 404 no se arregla reintentando.
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status === 404) && failureCount < 1,
  })

export const technologiesQuery = queryOptions({
  queryKey: ['technologies'],
  queryFn: getTechnologies,
})

export const servicesQuery = queryOptions({
  queryKey: ['services'],
  queryFn: getServices,
})

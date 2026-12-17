import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import type { Project, ProjectDetail, Service, Technology } from '@/types/api'
import LocationDisplay from './LocationDisplay'

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>

/** Reemplaza `fetch` por una función falsa que responde según la URL pedida. */
export function mockApi(handler: Handler) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
    handler(new URL(String(input)), init),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Última URL pedida a la API. */
export const lastRequestUrl = (fetchMock: ReturnType<typeof mockApi>) =>
  new URL(String(fetchMock.mock.calls.at(-1)?.[0]))

export const isPost = (init?: RequestInit) => init?.method === 'POST'

export const page = <T,>(results: T[], count = results.length) => ({
  count,
  next: null,
  previous: null,
  results,
})

export const technology = (id: number, name: string): Technology => ({
  id,
  name,
  category: 'tool',
  level: 'comfortable',
  logo: '',
  color: '',
})

export const project = (id: number, overrides: Partial<Project> = {}): Project => ({
  id,
  title: `Proyecto ${id}`,
  slug: `proyecto-${id}`,
  client: 'Cliente',
  main_image: null,
  short_description: `Descripción ${id}`,
  technologies: [technology(1, 'Python')],
  status: 'completed',
  featured: false,
  created_at: '2026-01-01T00:00:00Z',
  ...overrides,
})

export const projectDetail = (overrides: Partial<ProjectDetail> = {}): ProjectDetail => ({
  ...project(1, { title: 'Mi Proyecto' }),
  full_description: 'Línea 1\nLínea 2',
  problem: 'Un problema',
  goal: 'Una meta',
  solution: 'Una solución',
  result: 'Un resultado',
  impact: '',
  lessons_learned: '',
  repo_url: '',
  demo_url: '',
  ...overrides,
})

export const service = (id: number, name: string): Service => ({
  id,
  category: { id: 1, name: 'Web', slug: 'web', description: '', active: true },
  name,
  slug: `servicio-${id}`,
  icon: 'fa-code',
  short_description: `Resumen ${id}`,
  description: '',
  process: '',
  benefits: '',
  target_audience: '',
  features: [],
  technologies: [{ id: 1, name: 'Django', category: 'framework' }],
  image: null,
  featured: false,
  active: true,
  created_at: '2026-01-01T00:00:00Z',
})

/** Renderiza con router y React Query; muestra la URL actual en `data-testid="location"`. */
export function renderAt(ui: ReactElement, path: string, routePath = '*') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={ui} />
        </Routes>
        <LocationDisplay />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

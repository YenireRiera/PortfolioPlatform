import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ApiError } from '@/api/client'
import { projectsQuery } from '@/api/queries'
import Container from '@/components/ui/Container'
import ErrorState from '@/components/ui/ErrorState'
import Pagination from '@/components/ui/Pagination'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { inputStyles } from '@/components/ui/formStyles'
import ProjectCard from '@/features/portfolio/ProjectCard'
import { cn } from '@/lib/cn'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import type { ProjectStatus } from '@/types/api'

const PAGE_SIZE = 9
const SEARCH_DELAY_MS = 350

const STATUS_FILTERS: { value: ProjectStatus | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'completed', label: 'Completados' },
  { value: 'in_progress', label: 'En progreso' },
]

const parseStatus = (value: string | null): ProjectStatus | undefined =>
  value === 'completed' || value === 'in_progress' ? value : undefined

const parsePage = (value: string | null) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export default function Projects() {
  useDocumentTitle('Proyectos')

  // Los filtros viven en la URL: se pueden compartir y el botón "atrás" funciona.
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  const status = parseStatus(searchParams.get('estado'))
  const page = parsePage(searchParams.get('page'))

  // El input mantiene su propio texto; la URL se actualiza al dejar de escribir.
  const [text, setText] = useState(search)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestParams = useRef(searchParams)

  useEffect(() => {
    latestParams.current = searchParams
  })
  useEffect(() => () => clearTimeout(timer.current), [])

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useQuery({
    ...projectsQuery({
      search: search || undefined,
      status,
      page: page > 1 ? page : undefined,
      page_size: PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  })

  const updateParams = (
    changes: Record<string, string | undefined>,
    options?: { replace?: boolean },
  ) => {
    const next = new URLSearchParams(latestParams.current)
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setSearchParams(next, options)
  }

  const handleSearchChange = (value: string) => {
    setText(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => updateParams({ q: value.trim() || undefined, page: undefined }, { replace: true }),
      SEARCH_DELAY_MS,
    )
  }

  const goToPage = (target: number) => {
    updateParams({ page: target > 1 ? String(target) : undefined })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const clearFilters = () => {
    clearTimeout(timer.current)
    setText('')
    setSearchParams({})
  }

  const hasFilters = Boolean(search || status)
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0
  const pageDoesNotExist = isError && error instanceof ApiError && error.status === 404 && page > 1

  return (
    <section className="py-16">
      <Container>
        <SectionHeading
          eyebrow="Portafolio"
          title="Proyectos"
          description="Casos reales: el problema, la solución y el resultado."
        />

        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <label htmlFor="project-search" className="sr-only">
              Buscar proyectos
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400"
            />
            <input
              id="project-search"
              type="search"
              value={text}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Buscar por título, cliente o descripción"
              className={inputStyles(false, 'pl-10')}
            />
          </div>

          <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map(({ value, label }) => {
              const active = (status ?? '') === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateParams({ estado: value || undefined, page: undefined })}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-sm font-medium transition',
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <p aria-live="polite" className="mt-6 min-h-5 text-sm text-neutral-500">
          {data && !isError && `${data.count} ${data.count === 1 ? 'proyecto' : 'proyectos'}`}
        </p>

        <div
          className={cn(
            'mt-4 grid gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3',
            isPlaceholderData && 'opacity-60',
          )}
        >
          {isPending && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-96" />)}
          {data?.results.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {isError && (
          <div className="mt-4">
            {pageDoesNotExist ? (
              <ErrorState message="Esa página no existe." onRetry={() => goToPage(1)} />
            ) : (
              <ErrorState onRetry={() => refetch()} />
            )}
          </div>
        )}

        {data?.results.length === 0 && (
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center">
            <p className="text-neutral-600">
              {hasFilters
                ? 'No encontramos proyectos con esos filtros.'
                : 'Pronto habrá nuevos proyectos.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className={buttonStyles('secondary', 'mt-4')}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}

        {data && !isError && <Pagination page={page} totalPages={totalPages} onChange={goToPage} />}
      </Container>
    </section>
  )
}

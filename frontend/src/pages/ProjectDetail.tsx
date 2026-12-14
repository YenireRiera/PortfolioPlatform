import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Code, ExternalLink } from 'lucide-react'
import { ApiError } from '@/api/client'
import { projectQuery } from '@/api/queries'
import Badge from '@/components/ui/Badge'
import Container from '@/components/ui/Container'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { STATUS_LABELS } from '@/lib/labels'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const backLink = (
  <Link
    to="/proyectos"
    className="inline-flex items-center gap-2 text-sm text-neutral-600 transition hover:text-neutral-900"
  >
    <ArrowLeft aria-hidden className="size-4" />
    Todos los proyectos
  </Link>
)

export default function ProjectDetail() {
  const { slug = '' } = useParams()
  const { data: project, isPending, isError, error, refetch } = useQuery(projectQuery(slug))

  useDocumentTitle(project?.title ?? (isError ? 'Proyecto no encontrado' : undefined))

  const notFound = isError && error instanceof ApiError && error.status === 404

  if (isPending) {
    return (
      <section className="py-16">
        <Container className="max-w-4xl space-y-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-80" />
        </Container>
      </section>
    )
  }

  if (notFound) {
    return (
      <section className="py-16">
        <Container className="max-w-4xl space-y-6">
          {backLink}
          <h1 className="text-3xl font-semibold tracking-tight">Proyecto no encontrado</h1>
          <p className="text-neutral-600">
            Puede que el enlace sea incorrecto o que el proyecto ya no esté disponible.
          </p>
          <Link to="/proyectos" className={buttonStyles('primary')}>
            Ver todos los proyectos
          </Link>
        </Container>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="py-16">
        <Container className="max-w-4xl space-y-6">
          {backLink}
          <ErrorState onRetry={() => refetch()} />
        </Container>
      </section>
    )
  }

  const caseStudy = [
    { title: 'El problema', text: project.problem },
    { title: 'El objetivo', text: project.goal },
    { title: 'La solución', text: project.solution },
    { title: 'El resultado', text: project.result },
    { title: 'Impacto', text: project.impact },
    { title: 'Lecciones aprendidas', text: project.lessons_learned },
  ].filter((section) => section.text.trim())

  return (
    <article className="py-16">
      <Container className="max-w-4xl">
        {backLink}

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            {project.client && (
              <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
                {project.client}
              </p>
            )}
            <Badge>{STATUS_LABELS[project.status]}</Badge>
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-pretty text-neutral-600">
            {project.short_description}
          </p>

          {project.technologies.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li key={tech.id}>
                  <Badge>{tech.name}</Badge>
                </li>
              ))}
            </ul>
          )}

          {(project.demo_url || project.repo_url) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonStyles('primary')}
                >
                  Ver demo
                  <ExternalLink aria-hidden className="size-4" />
                </a>
              )}
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonStyles('secondary')}
                >
                  Ver código
                  <Code aria-hidden className="size-4" />
                </a>
              )}
            </div>
          )}
        </header>

        {project.main_image && (
          <div className="mt-12 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
            <img
              src={project.main_image}
              alt={project.title}
              className="max-h-112 w-full object-contain p-8"
            />
          </div>
        )}

        {project.full_description.trim() && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">Sobre el proyecto</h2>
            <p className="mt-4 leading-relaxed whitespace-pre-line text-neutral-700">
              {project.full_description}
            </p>
          </div>
        )}

        {caseStudy.length > 0 && (
          <div className="mt-12 divide-y divide-neutral-200 border-t border-neutral-200">
            {caseStudy.map((section) => (
              <section key={section.title} className="grid gap-3 py-8 md:grid-cols-[12rem_1fr]">
                <h2 className="text-sm font-semibold text-neutral-900">{section.title}</h2>
                <p className="leading-relaxed whitespace-pre-line text-neutral-700">
                  {section.text}
                </p>
              </section>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-3xl bg-neutral-900 px-8 py-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-balance text-white">
            ¿Tienes un caso parecido?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-neutral-300">
            Cuéntame tu situación y revisamos cómo resolverla.
          </p>
          <Link
            to="/contacto"
            className={buttonStyles(
              'primary',
              'mt-6 bg-white text-neutral-900 hover:bg-neutral-100',
            )}
          >
            Escríbeme
          </Link>
        </div>
      </Container>
    </article>
  )
}

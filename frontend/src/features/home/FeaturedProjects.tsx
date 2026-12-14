import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { projectsQuery } from '@/api/queries'
import Container from '@/components/ui/Container'
import ErrorState from '@/components/ui/ErrorState'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'
import { buttonStyles } from '@/components/ui/buttonStyles'
import ProjectCard from '@/features/portfolio/ProjectCard'

export default function FeaturedProjects() {
  const { data, isPending, isError, refetch } = useQuery(projectsQuery({ featured: true }))

  return (
    <section className="py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Portafolio"
            title="Proyectos destacados"
            description="Casos reales: el problema, la solución y el resultado."
          />
          <Link to="/proyectos" className={buttonStyles('secondary')}>
            Ver todos
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isPending && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96" />)}
          {data?.results.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {isError && (
          <div className="mt-12">
            <ErrorState onRetry={() => refetch()} />
          </div>
        )}
        {data?.results.length === 0 && (
          <p className="mt-12 text-neutral-500">Pronto habrá nuevos proyectos.</p>
        )}
      </Container>
    </section>
  )
}

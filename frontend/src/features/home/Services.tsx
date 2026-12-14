import { useQuery } from '@tanstack/react-query'
import { servicesQuery } from '@/api/queries'
import Container from '@/components/ui/Container'
import ErrorState from '@/components/ui/ErrorState'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'
import ServiceCard from '@/features/services/ServiceCard'

export default function Services() {
  const { data, isPending, isError, refetch } = useQuery(servicesQuery)

  // Sin servicios cargados en el admin, la sección no se muestra.
  if (data?.results.length === 0) return null

  return (
    <section className="py-20">
      <Container>
        <SectionHeading
          eyebrow="Servicios"
          title="Cómo puedo ayudarte"
          description="Soluciones de software para distintas necesidades."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isPending && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-64" />)}
          {data?.results.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>

        {isError && (
          <div className="mt-12">
            <ErrorState onRetry={() => refetch()} />
          </div>
        )}
      </Container>
    </section>
  )
}

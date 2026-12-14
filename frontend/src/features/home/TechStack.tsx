import { useQuery } from '@tanstack/react-query'
import { technologiesQuery } from '@/api/queries'
import Badge from '@/components/ui/Badge'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'
import type { TechCategory } from '@/types/api'

const CATEGORIES: { key: TechCategory; label: string }[] = [
  { key: 'language', label: 'Lenguajes' },
  { key: 'framework', label: 'Frameworks' },
  { key: 'database', label: 'Bases de datos' },
  { key: 'tool', label: 'Herramientas' },
]

export default function TechStack() {
  const { data, isPending } = useQuery(technologiesQuery)

  const groups = CATEGORIES.map(({ key, label }) => ({
    label,
    items: data?.filter((tech) => tech.category === key) ?? [],
  })).filter((group) => group.items.length > 0)

  return (
    <section className="border-y border-neutral-200 bg-neutral-50 py-20">
      <Container>
        <SectionHeading eyebrow="Stack" title="Tecnologías con las que trabajo" />
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {isPending && Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24" />)}
          {groups.map((group) => (
            <div key={group.label}>
              <h3 className="text-sm font-semibold text-neutral-900">{group.label}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((tech) => (
                  <li key={tech.id}>
                    <Badge className="bg-white px-3 py-1 text-sm">{tech.name}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

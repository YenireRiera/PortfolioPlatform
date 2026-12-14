import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Service } from '@/types/api'
import ServiceIcon from './ServiceIcon'

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-neutral-300 hover:shadow-sm">
      <div className="text-accent flex size-11 items-center justify-center rounded-xl bg-neutral-100">
        <ServiceIcon name={service.icon} aria-hidden className="size-5" />
      </div>
      <p className="mt-5 text-xs font-medium tracking-wide text-neutral-500 uppercase">
        {service.category.name}
      </p>
      <h3 className="mt-1 text-lg font-semibold tracking-tight">{service.name}</h3>
      <p className="mt-2 text-sm text-neutral-600">{service.short_description}</p>

      {service.technologies.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {service.technologies.map((tech) => (
            <li key={tech.id}>
              <Badge>{tech.name}</Badge>
            </li>
          ))}
        </ul>
      )}

      <Link
        to={`/contacto?servicio=${service.id}`}
        className="hover:text-accent mt-6 inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-neutral-900 transition"
      >
        Consultar este servicio
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </article>
  )
}

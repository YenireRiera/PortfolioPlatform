import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Project } from '@/types/api'

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:border-neutral-300 hover:shadow-sm">
      <Link to={`/proyectos/${project.slug}`} className="block">
        <div className="aspect-16/10 overflow-hidden bg-neutral-50">
          {project.main_image ? (
            <img
              src={project.main_image}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-contain p-8 transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-400">
              Sin imagen
            </div>
          )}
        </div>
        <div className="space-y-3 p-6">
          {project.client && (
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
              {project.client}
            </p>
          )}
          <h3 className="flex items-center justify-between gap-2 text-lg font-semibold tracking-tight">
            {project.title}
            <ArrowUpRight className="group-hover:text-accent size-5 text-neutral-400 transition" />
          </h3>
          <p className="line-clamp-3 text-sm text-neutral-600">{project.short_description}</p>
          <ul className="flex flex-wrap gap-2 pt-1">
            {project.technologies.map((tech) => (
              <li key={tech.id}>
                <Badge>{tech.name}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </article>
  )
}

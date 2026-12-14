import type { ProjectStatus } from '@/types/api'

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  in_progress: 'En progreso',
  completed: 'Completado',
}

import { buttonStyles } from './buttonStyles'

interface Props {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

const disabledStyles = 'disabled:pointer-events-none disabled:opacity-50'

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginación" className="mt-12 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={buttonStyles('secondary', disabledStyles)}
      >
        Anterior
      </button>
      <span className="text-sm text-neutral-600">
        Página {page} de {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={buttonStyles('secondary', disabledStyles)}
      >
        Siguiente
      </button>
    </nav>
  )
}

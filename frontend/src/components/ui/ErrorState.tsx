import { buttonStyles } from './buttonStyles'

interface Props {
  message?: string
  onRetry?: () => void
}

export default function ErrorState({
  message = 'No pudimos cargar la información.',
  onRetry,
}: Props) {
  return (
    <div role="alert" className="rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center">
      <p className="text-sm text-neutral-600">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={buttonStyles('secondary', 'mt-4')}>
          Reintentar
        </button>
      )}
    </div>
  )
}

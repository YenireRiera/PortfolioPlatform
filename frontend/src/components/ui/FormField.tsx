import type { ReactNode } from 'react'

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface Props {
  id: string
  label: string
  required?: boolean
  error?: string
  children: (control: ControlProps) => ReactNode
}

export default function FormField({ id, label, required, error, children }: Props) {
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">
        {label}
        {required ? (
          <span aria-hidden className="text-red-600">
            {' '}
            *
          </span>
        ) : (
          <span className="font-normal text-neutral-500"> (opcional)</span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

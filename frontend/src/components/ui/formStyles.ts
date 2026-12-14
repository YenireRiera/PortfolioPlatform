import { cn } from '@/lib/cn'

export const inputStyles = (hasError = false, className?: string) =>
  cn(
    'block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
    hasError ? 'border-red-500' : 'border-neutral-300',
    className,
  )

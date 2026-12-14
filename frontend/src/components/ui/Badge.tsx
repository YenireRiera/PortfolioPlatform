import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export default function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-medium text-neutral-700',
        className,
      )}
      {...props}
    />
  )
}

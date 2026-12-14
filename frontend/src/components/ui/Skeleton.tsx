import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export default function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div aria-hidden className={cn('animate-pulse rounded-2xl bg-neutral-100', className)} {...props} />
  )
}

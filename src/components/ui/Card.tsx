import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-line/70',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'ghost' | 'soft'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: Variant
}

const styles: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-[var(--shadow-soft)] hover:brightness-105',
  ghost: 'bg-transparent text-ink hover:bg-cream-deep',
  soft: 'bg-blush/60 text-ink hover:bg-blush',
}

export function Button({ className, variant = 'primary', children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50',
        styles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

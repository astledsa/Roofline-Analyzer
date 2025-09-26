import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full rounded-md border border-white/18 bg-surface/70 px-3 py-2 text-sm text-foreground focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-accent/60',
      className,
    )}
    {...props}
  >
    {children}
  </select>
))

Select.displayName = 'Select'

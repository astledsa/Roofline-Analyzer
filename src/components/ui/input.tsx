import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

type InputProps = React.InputHTMLAttributes<HTMLInputElement>

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full rounded-md border border-white/18 bg-surface/70 px-3 py-2 text-sm text-foreground placeholder:text-slate-400 focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-accent/60',
      className,
    )}
    {...props}
  />
))

Input.displayName = 'Input'

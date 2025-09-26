import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground hover:bg-blue-500 focus-visible:shadow-focus',
  secondary: 'bg-surface text-foreground border border-white/20 hover:border-white/40',
  ghost:
    'bg-transparent text-accent border border-white/10 hover:border-white/30 hover:bg-surface/45 focus-visible:shadow-focus',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none',
          variantClassNames[variant],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'

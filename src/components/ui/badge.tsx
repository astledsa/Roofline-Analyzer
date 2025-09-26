import { cn } from '../../lib/utils'

type BadgeProps = React.HTMLAttributes<HTMLSpanElement>

type BadgeVariant = 'default' | 'outline'

interface Props extends BadgeProps {
  variant?: BadgeVariant
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-accent/20 text-accent border border-white/30',
  outline: 'border border-white/40 text-accent',
}

export function Badge({ className, variant = 'default', ...props }: Props) {
  return (
    <span
      className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold', variants[variant], className)}
      {...props}
    />
  )
}

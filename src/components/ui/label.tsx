import { cn } from '../../lib/utils'

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>

export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn('flex items-center gap-2 text-sm font-medium text-foreground/80', className)}
      {...props}
    />
  )
}

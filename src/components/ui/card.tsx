import { cn } from '../../lib/utils'

type CardProps = React.HTMLAttributes<HTMLDivElement>

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-md border border-white/14 bg-surface/80 p-4 shadow-sm backdrop-blur', className)}
      {...props}
    >
      {children}
    </div>
  )
}

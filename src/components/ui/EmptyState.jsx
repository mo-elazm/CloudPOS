import { cn } from '../../lib/format'

export function EmptyState({ icon: Icon, title, hint, action, className, compact = false }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'py-10' : 'py-16',
        className,
      )}
    >
      {Icon && (
        <span className="mb-4 grid size-12 place-items-center rounded-2xl border border-line bg-surface2 text-muted">
          <Icon className="size-5" strokeWidth={1.7} />
        </span>
      )}
      <p className="font-display text-sm font-semibold text-ink">{title}</p>
      {hint && <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-muted">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

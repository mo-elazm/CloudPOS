import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/format'

const STYLES = {
  success: {
    icon: CheckCircle2,
    ring: 'border-accent-border bg-surface',
    iconWrap: 'bg-accent-soft text-accent',
    bar: 'bg-accent',
  },
  error: {
    icon: AlertTriangle,
    ring: 'border-danger/30 bg-surface',
    iconWrap: 'bg-danger-soft text-danger',
    bar: 'bg-danger',
  },
  info: {
    icon: Info,
    ring: 'border-line bg-surface',
    iconWrap: 'bg-info-soft text-info',
    bar: 'bg-info',
  },
}

export function ToastViewport() {
  const { t, toasts, dismissToast } = useApp()

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed end-4 top-[76px] z-[120] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:end-6 sm:top-[84px]">
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.success
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto flex animate-fade-up items-start gap-3 overflow-hidden rounded-xl border p-3.5 shadow-[var(--shadow-pop)]',
              style.ring,
            )}
          >
            <span className={cn('mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg', style.iconWrap)}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className="text-[0.75rem] font-semibold text-ink">{toast.title}</p>
              )}
              <p className="text-[0.75rem] leading-relaxed text-ink/90">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-muted transition hover:text-ink"
              aria-label={t('common.close')}
            >
              <X className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

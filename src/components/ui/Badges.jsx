import { Banknote, CreditCard, Globe, Smartphone, Store } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/format'

const STATUS_STYLES = {
  completed: 'bg-accent-soft text-accent border-accent-border',
  pending: 'bg-warn-soft text-warn border-warn/25',
  refunded: 'bg-danger-soft text-danger border-danger/25',
}

const STATUS_DOTS = {
  completed: 'bg-accent',
  pending: 'bg-warn',
  refunded: 'bg-danger',
}

export const PAYMENT_METHODS = [
  { id: 'cash', icon: Banknote },
  { id: 'card', icon: CreditCard },
  { id: 'applepay', icon: Smartphone },
]

export function StatusBadge({ status, className }) {
  const { t } = useApp()
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-[0.6875rem] font-semibold capitalize',
        STATUS_STYLES[status] || 'border-line bg-surface2 text-muted',
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', STATUS_DOTS[status] || 'bg-muted')} />
      {t(`orders.${status}`)}
    </span>
  )
}

export function ChannelBadge({ channel, className }) {
  const { t } = useApp()
  const isOnline = channel === 'online'
  const Icon = isOnline ? Globe : Store
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-[0.6875rem] font-semibold',
        isOnline
          ? 'border-violet/25 bg-violet-soft text-violet'
          : 'border-line bg-surface2 text-muted',
        className,
      )}
    >
      <Icon className="size-3" strokeWidth={2} />
      {t(isOnline ? 'orders.online' : 'orders.pos')}
    </span>
  )
}

export function PaymentLabel({ method, className }) {
  const { t } = useApp()
  const Icon = PAYMENT_METHODS.find((entry) => entry.id === method)?.icon || CreditCard
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted', className)}>
      <Icon className="size-3.5" />
      {t(`payment.${method}`)}
    </span>
  )
}

export function StockPill({ stock, threshold = 5, className, withCount = false }) {
  const { t } = useApp()
  const out = stock <= 0
  const low = !out && stock <= threshold
  const tone = out
    ? 'border-danger/25 bg-danger-soft text-danger'
    : low
      ? 'border-warn/25 bg-warn-soft text-warn'
      : 'border-line bg-surface2/90 text-muted'

  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-md border px-2 text-[0.625rem] font-semibold backdrop-blur',
        tone,
        className,
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          out ? 'bg-danger' : low ? 'bg-warn' : 'bg-accent',
        )}
      />
      {out
        ? t('pos.outOfStock')
        : withCount
          ? t('pos.stockLeft', { count: stock })
          : low
            ? t('pos.lowStock')
            : t('pos.inStock')}
    </span>
  )
}

import { Minus, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/format'

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = Infinity,
  size = 'md',
  className,
  tone = 'default',
}) {
  const { t } = useApp()
  const small = size === 'sm'
  const disabledMinus = value <= min
  const disabledPlus = value >= max

  const buttonClass = cn(
    'grid place-items-center rounded-md text-muted transition',
    'hover:bg-surface3 hover:text-ink disabled:pointer-events-none disabled:opacity-30',
    tone === 'accent' ? 'hover:bg-accent-soft hover:text-accent' : '',
    small ? 'size-6' : 'size-7',
  )

  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface2 p-1',
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabledMinus}
        aria-label={t('common.decreaseQty')}
      >
        <Minus className={small ? 'size-3' : 'size-3.5'} />
      </button>
      <span
        className={cn(
          'select-none text-center font-mono font-semibold tabular-nums text-ink',
          small ? 'w-5 text-[0.7rem]' : 'w-6 text-xs',
        )}
      >
        {value}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabledPlus}
        aria-label={t('common.increaseQty')}
      >
        <Plus className={small ? 'size-3' : 'size-3.5'} />
      </button>
    </div>
  )
}

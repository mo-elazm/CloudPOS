import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/format'

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  eyebrow,
  children,
  footer,
  width = 'sm:max-w-md',
  label = 'Panel',
}) {
  const { t } = useApp()
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <div
        className="absolute inset-0 animate-fade-in bg-black/65 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          'absolute inset-y-0 end-0 flex w-full animate-slide-end flex-col border-s border-line bg-surface shadow-[var(--shadow-pop)]',
          width,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-5">
          <div className="min-w-0">
            {eyebrow && (
              <p className="mb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-accent">
                {eyebrow}
              </p>
            )}
            <h2 className="font-display text-lg font-bold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="icon-btn -me-1 -mt-1 shrink-0" aria-label={t('common.close')}>
            <X className="size-4" />
          </button>
        </header>

        <div className="scroll-thin flex-1 overflow-y-auto">{children}</div>

        {footer && (
          <footer className="border-t border-line bg-surface px-5 py-4">{footer}</footer>
        )}
      </aside>
    </div>,
    document.body,
  )
}

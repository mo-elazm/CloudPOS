import { cn } from '../../lib/format'

export function LogoMark({ size = 34, className, rounded = 'rounded-[10px]' }) {
  return (
    <span
      className={cn('grid shrink-0 place-items-center shadow-[0_8px_20px_-10px_rgba(16,185,129,0.9)]', rounded, className)}
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" style={{ width: size * 0.62, height: size * 0.62 }}>
        <path
          d="M17.6 8.1a6.2 6.2 0 1 0 0 7.8"
          stroke="#03150E"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="18.6" cy="12" r="1.7" fill="#03150E" />
      </svg>
    </span>
  )
}

export function Wordmark({ collapsed = false, size = 'md', className }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <LogoMark size={size === 'sm' ? 30 : 34} />
      {!collapsed && (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={cn(
              'font-display font-extrabold tracking-[-0.03em] text-ink',
              size === 'sm' ? 'text-[0.95rem]' : 'text-[1.05rem]',
            )}
          >
            Cloud<span className="text-accent">POS</span>
          </span>
          <span className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.22em] text-muted">
            Retail OS
          </span>
        </span>
      )}
    </span>
  )
}

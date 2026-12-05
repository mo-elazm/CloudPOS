import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Boxes,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  ScanLine,
  Store,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { cn, initials } from '../lib/format'
import { Wordmark } from './ui/Logo'

const NAV_SECTIONS = [
  {
    key: 'nav.workspace',
    items: [
      { to: '/', icon: ScanLine, key: 'nav.pos', end: true },
      { to: '/store', icon: Store, key: 'nav.store' },
    ],
  },
  {
    key: 'nav.management',
    items: [
      { to: '/orders', icon: ReceiptText, key: 'nav.orders' },
      { to: '/inventory', icon: Boxes, key: 'nav.inventory' },
      { to: '/analytics', icon: BarChart3, key: 'nav.analytics' },
    ],
  },
]

function NavItem({ item, collapsed, onNavigate }) {
  const { t } = useApp()
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? t(item.key) : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[0.8125rem] font-medium transition-colors',
          collapsed ? 'justify-center px-0' : '',
          isActive
            ? 'bg-accent-soft text-accent'
            : 'text-muted hover:bg-surface2 hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute inset-y-2 start-0 w-[3px] rounded-e-full bg-accent" />
          )}
          <Icon
            className={cn('size-[18px] shrink-0 transition', isActive ? 'text-accent' : 'text-muted group-hover:text-ink')}
            strokeWidth={1.9}
          />
          {!collapsed && <span className="truncate">{t(item.key)}</span>}
          {collapsed && (
            <span className="pointer-events-none absolute start-full z-50 ms-2 hidden whitespace-nowrap rounded-md border border-line bg-surface px-2.5 py-1.5 text-[0.7rem] font-medium text-ink opacity-0 shadow-lg transition group-hover:block group-hover:opacity-100">
              {t(item.key)}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ collapsed, onToggleCollapse, mobile = false, onCloseMobile }) {
  const { t } = useApp()
  const { user, signOut, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const expanded = mobile || !collapsed

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || t('auth.demoUser')
  const role = isSupabaseConfigured && user ? user.email : t('nav.operator')

  const handleSignOut = async () => {
    await signOut()
    onCloseMobile?.()
    navigate('/login')
  }

  return (
    <aside
      className={cn(
        'h-full flex-col border-e border-line bg-surface',
        mobile ? 'flex w-[282px]' : 'sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:flex',
        !mobile && (collapsed ? 'w-[78px]' : 'w-[248px]'),
      )}
    >
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-line-soft',
          expanded ? 'justify-between px-4' : 'justify-center px-2',
        )}
      >
        <Link to="/" onClick={onCloseMobile} className="min-w-0">
          <Wordmark collapsed={!expanded} size="sm" />
        </Link>
        {mobile ? (
          <button type="button" onClick={onCloseMobile} className="icon-btn size-8" aria-label={t('common.close')}>
            <X className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn('icon-btn size-7 shrink-0', !expanded && 'hidden')}
            aria-label={t(collapsed ? 'nav.expand' : 'nav.collapse')}
            title={t(collapsed ? 'nav.expand' : 'nav.collapse')}
          >
            <PanelLeftClose className="size-4" />
          </button>
        )}
      </div>

      <nav className="scroll-thin flex-1 space-y-6 overflow-y-auto px-2.5 py-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.key}>
            {expanded ? (
              <p className="mb-2 px-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted/70">
                {t(section.key)}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-line" />
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavItem
                  key={item.to}
                  item={item}
                  collapsed={!expanded}
                  onNavigate={onCloseMobile}
                />
              ))}
            </div>
          </div>
        ))}

        {!expanded && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="icon-btn mx-auto flex"
            aria-label={t('nav.expand')}
            title={t('nav.expand')}
          >
            <PanelLeftOpen className="size-4" />
          </button>
        )}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-line-soft p-2.5">
        {expanded ? (
          <div className="rounded-xl border border-line bg-surface2/60 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              <span className="text-[0.6875rem] font-semibold text-ink">{t('topbar.liveSync')}</span>
            </div>
            <p className="mt-1.5 text-[0.625rem] leading-relaxed text-muted">{t('nav.systemNormal')}</p>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
          </div>
        )}

        <div
          className={cn(
            'flex items-center gap-2.5 rounded-xl border border-transparent p-1.5 transition hover:border-line hover:bg-surface2',
            !expanded && 'justify-center',
          )}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-accent-border bg-accent-soft text-[0.65rem] font-bold text-accent">
            {initials(displayName)}
          </span>
          {expanded && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.7rem] font-semibold text-ink">{displayName}</p>
                <p className="truncate text-[0.6rem] text-muted">{role}</p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="icon-btn size-7 shrink-0"
                title={t('nav.signOut')}
                aria-label={t('nav.signOut')}
              >
                <LogOut className="size-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

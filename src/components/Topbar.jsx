import { Link } from 'react-router-dom'
import { Bell, Menu, Moon, Search, Sun } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { cn, initials } from '../lib/format'

export function Topbar({ title, onOpenSearch, onOpenMobile }) {
  const { t, lang, toggleLang, theme, toggleTheme } = useApp()
  const { user, isSupabaseConfigured } = useAuth()

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || t('auth.demoUser')

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-app/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-7">
        <button
          type="button"
          onClick={onOpenMobile}
          className="icon-btn lg:hidden"
          aria-label={t('common.openNavigation')}
        >
          <Menu className="size-[18px]" />
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="hidden text-[0.575rem] font-semibold uppercase tracking-[0.16em] text-muted sm:block">
              {t('nav.workspace')}
            </p>
            <h1 className="truncate font-display text-[0.9rem] font-bold tracking-tight text-ink sm:text-[0.95rem]">
              {title}
            </h1>
          </div>
          <span className="hidden h-8 w-px bg-line xl:block" />
          <span className="hidden h-7 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-[0.65rem] font-medium text-muted xl:flex">
            <span className="size-1.5 rounded-full bg-accent" />
            {t('topbar.registerOpen')}
          </span>
        </div>

        <div className="ms-auto flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className={cn(
              'group hidden h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-start transition hover:border-muted/40 hover:bg-surface2 md:flex md:w-[280px] xl:w-[320px]',
            )}
            aria-label={t('topbar.search')}
          >
            <Search className="size-4 shrink-0 text-muted" />
            <span className="min-w-0 flex-1 truncate text-[0.75rem] text-muted">{t('topbar.search')}</span>
            <span className="kbd h-5 bg-surface2">⌘K</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="icon-btn md:hidden"
            aria-label={t('topbar.search')}
          >
            <Search className="size-[18px]" />
          </button>

          <span
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[0.65rem] font-medium text-muted 2xl:flex"
            title={isSupabaseConfigured ? undefined : t('topbar.demoData')}
          >
            <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" />
            {isSupabaseConfigured ? t('topbar.liveSync') : t('common.demoMode')}
          </span>

          <div
            className="flex h-9 items-center rounded-lg border border-line bg-surface p-0.5"
            role="group"
            aria-label={t('topbar.language')}
          >
            {[
              { code: 'en', label: 'EN' },
              { code: 'ar', label: 'ع' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  if (lang !== item.code) toggleLang()
                }}
                className={cn(
                  'grid h-7 min-w-[30px] place-items-center rounded-md px-1.5 text-[0.65rem] font-bold transition',
                  lang === item.code
                    ? 'bg-surface3 text-ink shadow-sm'
                    : 'text-muted hover:text-ink',
                )}
                aria-pressed={lang === item.code}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="icon-btn"
            aria-label={t('topbar.theme')}
            title={t('topbar.theme')}
          >
            {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>

          <button
            type="button"
            className="icon-btn relative hidden sm:inline-flex"
            aria-label={t('topbar.notifications')}
            title={t('topbar.notifications')}
          >
            <Bell className="size-[18px]" />
            <span className="absolute end-2 top-2 size-1.5 rounded-full border border-surface bg-accent" />
          </button>

          <Link
            to="/login"
            className="ms-0.5 grid size-9 place-items-center rounded-lg border border-accent-border bg-accent-soft text-[0.65rem] font-bold text-accent transition hover:bg-accent/20"
            title={t('topbar.account')}
            aria-label={t('topbar.account')}
          >
            {initials(displayName)}
          </Link>
        </div>
      </div>
    </header>
  )
}

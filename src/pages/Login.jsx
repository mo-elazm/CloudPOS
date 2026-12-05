import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Formik } from 'formik'
import * as Yup from 'yup'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
  Zap,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { cn } from '../lib/format'
import { LogoMark, Wordmark } from '../components/ui/Logo'

export default function LoginPage() {
  const { t, lang, toggleLang, theme, toggleTheme, toast } = useApp()
  const { signIn, signUp, signInDemo, isSupabaseConfigured, user } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const isSignUp = mode === 'signup'

  const validationSchema = Yup.object({
    email: Yup.string().trim().email(t('auth.invalidEmail')).required(t('common.required')),
    password: Yup.string().min(8, t('auth.passwordShort')).required(t('common.required')),
    ...(isSignUp
      ? {
          full_name: Yup.string().trim().min(2, t('auth.nameRequired')).required(t('common.required')),
          confirm_password: Yup.string()
            .oneOf([Yup.ref('password')], t('auth.passwordMismatch'))
            .required(t('common.required')),
        }
      : {}),
  })

  const finish = () => {
    navigate('/')
  }

  const handleSubmit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      if (isSignUp) {
        await signUp(values.email, values.password, values.full_name)
        toast(t('auth.signUpSuccess'), 'success')
      } else {
        await signIn(values.email, values.password)
        toast(t('auth.welcomeBack'), 'success')
      }
      finish()
    } catch (error) {
      helpers.setStatus(
        error?.message || (isSignUp ? t('auth.signUpFailed') : t('auth.signInFailed')),
      )
    } finally {
      helpers.setSubmitting(false)
    }
  }

  const handleDemo = () => {
    signInDemo()
    finish()
  }

  return (
    <div className="grid min-h-screen bg-app lg:grid-cols-[1fr_1.02fr]">
      <main className="relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Link to="/" className="shrink-0">
            <Wordmark size="sm" />
          </Link>
          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[0.7rem] font-medium text-muted transition hover:bg-surface2 hover:text-ink sm:flex"
            >
              <ArrowLeft className="size-3.5 rtl:rotate-180" />
              {t('auth.backHome')}
            </Link>
            <div className="flex h-8 items-center rounded-lg border border-line bg-surface p-0.5">
              {[
                { code: 'en', label: 'EN' },
                { code: 'ar', label: 'ع' },
              ].map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => lang !== item.code && toggleLang()}
                  className={cn(
                    'grid h-6 min-w-[26px] place-items-center rounded-md px-1 text-[0.6rem] font-bold transition',
                    lang === item.code ? 'bg-surface3 text-ink' : 'text-muted hover:text-ink',
                  )}
                  aria-pressed={lang === item.code}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={toggleTheme} className="icon-btn size-8" aria-label={t('topbar.theme')}>
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-2 sm:px-8">
          <div className="w-full max-w-[400px]">
            <div className="mb-6 inline-flex rounded-xl border border-line bg-surface p-1">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={cn(
                  'h-8 rounded-lg px-4 text-[0.75rem] font-semibold transition',
                  !isSignUp ? 'bg-surface3 text-ink shadow-sm' : 'text-muted hover:text-ink',
                )}
              >
                {t('auth.signIn')}
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={cn(
                  'h-8 rounded-lg px-4 text-[0.75rem] font-semibold transition',
                  isSignUp ? 'bg-surface3 text-ink shadow-sm' : 'text-muted hover:text-ink',
                )}
              >
                {t('auth.createAccount')}
              </button>
            </div>

            <h1 className="font-display text-[1.9rem] font-extrabold tracking-[-0.04em] text-ink">
              {isSignUp ? t('auth.createAccount') : t('auth.welcomeBack')}
            </h1>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
              {isSignUp ? t('auth.createSubtitle') : t('auth.signInSubtitle')}
            </p>

            {!isSupabaseConfigured && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-info/25 bg-info-soft px-3.5 py-3">
                <Globe className="mt-0.5 size-4 shrink-0 text-info" />
                <div>
                  <p className="text-[0.7rem] font-semibold text-info">{t('common.demoMode')}</p>
                  <p className="mt-0.5 text-[0.65rem] leading-relaxed text-ink/75">{t('auth.demoNote')}</p>
                </div>
              </div>
            )}

            <Formik
              key={mode}
              initialValues={{ email: '', password: '', full_name: '', confirm_password: '' }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {(formik) => (
                <form onSubmit={formik.handleSubmit} className="mt-6 space-y-3.5">
                  {isSignUp && (
                    <div>
                      <label className="label" htmlFor="full_name">
                        {t('auth.fullName')}
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                        <input
                          id="full_name"
                          name="full_name"
                          value={formik.values.full_name}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          placeholder="Noura Al-Harbi"
                          autoComplete="name"
                          className={cn(
                            'input h-11 ps-9',
                            formik.touched.full_name && formik.errors.full_name && 'border-danger/60',
                          )}
                        />
                      </div>
                      {formik.touched.full_name && formik.errors.full_name && (
                        <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.full_name}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="label" htmlFor="email">
                      {t('auth.email')}
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="you@cloudpos.store"
                        autoComplete="email"
                        className={cn(
                          'input h-11 ps-9',
                          formik.touched.email && formik.errors.email && 'border-danger/60',
                        )}
                      />
                    </div>
                    {formik.touched.email && formik.errors.email && (
                      <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="label" htmlFor="password">
                      {t('auth.password')}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formik.values.password}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="••••••••"
                        autoComplete={isSignUp ? 'new-password' : 'current-password'}
                        className={cn(
                          'input h-11 ps-9 pe-10',
                          formik.touched.password && formik.errors.password && 'border-danger/60',
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
                        aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    {formik.touched.password && formik.errors.password ? (
                      <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.password}</p>
                    ) : (
                      <p className="mt-1 text-[0.6rem] text-muted">{t('auth.passwordHint')}</p>
                    )}
                  </div>

                  {isSignUp && (
                    <div>
                      <label className="label" htmlFor="confirm_password">
                        {t('auth.confirmPassword')}
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                        <input
                          id="confirm_password"
                          name="confirm_password"
                          type={showConfirm ? 'text' : 'password'}
                          value={formik.values.confirm_password}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className={cn(
                            'input h-11 ps-9 pe-10',
                            formik.touched.confirm_password &&
                              formik.errors.confirm_password &&
                              'border-danger/60',
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm((current) => !current)}
                          className="absolute end-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
                          aria-label={showConfirm ? t('auth.hidePassword') : t('auth.showPassword')}
                        >
                          {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                      {formik.touched.confirm_password && formik.errors.confirm_password && (
                        <p className="mt-1 text-[0.65rem] text-danger">{formik.errors.confirm_password}</p>
                      )}
                    </div>
                  )}

                  {formik.status && (
                    <div className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2.5">
                      <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-danger" />
                      <p className="text-[0.65rem] leading-relaxed text-danger">{formik.status}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={formik.isSubmitting}
                    className="btn btn-primary h-11 w-full text-[0.8rem]"
                  >
                    {formik.isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        {t('auth.working')}
                      </>
                    ) : (
                      <>
                        {isSignUp ? t('auth.submitSignUp') : t('auth.submitSignIn')}
                        <ArrowRight className="size-4 rtl:rotate-180" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </Formik>

            {!isSupabaseConfigured && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-[0.6rem] font-medium uppercase tracking-[0.14em] text-muted">
                    {t('common.optional')}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>
                <button type="button" onClick={handleDemo} className="btn btn-outline h-10 w-full text-[0.75rem]">
                  <Sparkles className="size-4 text-accent" />
                  {t('auth.demoCta')}
                </button>
              </>
            )}

            {user && (
              <Link
                to="/"
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-accent-border bg-accent-soft text-[0.75rem] font-semibold text-accent transition hover:bg-accent/15"
              >
                <Check className="size-4" />
                {t('auth.backHome')}
              </Link>
            )}

            <p className="mt-5 text-center text-[0.62rem] leading-relaxed text-muted">
              {t('auth.terms')}
            </p>

            <p className="mt-4 text-center text-[0.7rem] text-muted">
              {isSignUp ? t('auth.haveAccount') : t('auth.noAccount')}{' '}
              <button
                type="button"
                onClick={() => setMode(isSignUp ? 'signin' : 'signup')}
                className="font-semibold text-accent hover:underline"
              >
                {isSignUp ? t('auth.signIn') : t('auth.createAccount')}
              </button>
            </p>
          </div>
        </div>
      </main>

      <aside className="relative hidden overflow-hidden border-s border-line bg-surface lg:flex lg:flex-col">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="glow-accent pointer-events-none absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-app/60 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted backdrop-blur">
              <span className="size-1.5 rounded-full bg-accent" />
              Retail OS · v1.0
            </span>
            <LogoMark size={36} />
          </div>

          <div className="max-w-md">
            <h2 className="font-display text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-ink xl:text-[2.9rem]">
              {t('auth.brandTitle')}
            </h2>
            <p className="mt-4 text-[0.875rem] leading-relaxed text-muted">{t('auth.brandSubtitle')}</p>

            <ul className="mt-8 space-y-4">
              {[
                { icon: Layers, title: t('auth.feature1'), desc: t('auth.feature1Desc') },
                { icon: Zap, title: t('auth.feature2'), desc: t('auth.feature2Desc') },
                { icon: BarChart3, title: t('auth.feature3'), desc: t('auth.feature3Desc') },
              ].map((feature) => (
                <li key={feature.title} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent-border bg-accent-soft text-accent">
                    <feature.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[0.8rem] font-semibold text-ink">{feature.title}</p>
                    <p className="mt-0.5 text-[0.7rem] leading-relaxed text-muted">{feature.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-md rounded-2xl border border-line bg-app/70 p-4 shadow-[var(--shadow-card)] backdrop-blur">
            <div className="flex items-center justify-between border-b border-line-soft pb-3">
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted">
                {t('topbar.liveSync')}
              </span>
              <span className="flex items-center gap-1.5 text-[0.6rem] font-medium text-accent">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" />
                {t('nav.systemNormal')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-3">
              <div>
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-muted">
                  {t('analytics.revenue')}
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">SAR 24.8K</p>
              </div>
              <div>
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-muted">
                  {t('analytics.orders')}
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">128</p>
              </div>
              <div>
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-muted">
                  {t('analytics.online')}
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">38%</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

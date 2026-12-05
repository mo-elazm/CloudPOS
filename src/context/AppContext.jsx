import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { dictionaries, en } from '../i18n/translations'

const AppContext = createContext(null)

const THEME_KEY = 'cloudpos.theme'
const LANG_KEY = 'cloudpos.lang'

function readStored(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => readStored(THEME_KEY, 'dark'))
  const [lang, setLang] = useState(() => readStored(LANG_KEY, 'en'))
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* ignore */
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090B' : '#F8FAFC')
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const t = useCallback(
    (key, vars) => {
      const dict = dictionaries[lang] || en
      let value = dict[key] ?? en[key] ?? key
      if (vars && typeof value === 'string') {
        Object.entries(vars).forEach(([name, replacement]) => {
          value = value.replaceAll(`{${name}}`, String(replacement))
        })
      }
      return value
    },
    [lang],
  )

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    (message, type = 'success', options = {}) => {
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      setToasts((current) => [...current.slice(-3), { id, message, type, ...options }])
      window.setTimeout(() => {
        setToasts((current) => current.filter((entry) => entry.id !== id))
      }, options.duration ?? 4200)
      return id
    },
    [],
  )

  const value = useMemo(
    () => ({
      theme,
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRTL: lang === 'ar',
      setTheme,
      setLang,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      toggleLang: () => setLang((current) => (current === 'en' ? 'ar' : 'en')),
      t,
      toasts,
      toast,
      dismissToast,
    }),
    [theme, lang, t, toasts, toast, dismissToast],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}

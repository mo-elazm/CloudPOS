import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)
const DEMO_USER_KEY = 'cloudpos.demoUser'

function readDemoUser() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USER_KEY) || 'null')
  } catch {
    return null
  }
}

const makeDemoUser = (email, name) => ({
  id: 'demo-user',
  email: email || 'operator@cloudpos.demo',
  user_metadata: { full_name: name || 'CloudPOS Operator' },
  isDemo: true,
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readDemoUser())
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const persistDemo = useCallback((nextUser) => {
    setUser(nextUser)
    try {
      if (nextUser) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(nextUser))
      else localStorage.removeItem(DEMO_USER_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const signIn = useCallback(
    async (email, password) => {
      if (!isSupabaseConfigured) {
        const demo = makeDemoUser(email)
        persistDemo(demo)
        return demo
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return data.user
    },
    [persistDemo],
  )

  const signUp = useCallback(
    async (email, password, fullName) => {
      if (!isSupabaseConfigured) {
        const demo = makeDemoUser(email, fullName)
        persistDemo(demo)
        return demo
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      })
      if (error) throw error
      return data.user
    },
    [persistDemo],
  )

  const signInDemo = useCallback(() => {
    const demo = makeDemoUser('operator@cloudpos.demo', 'Demo Operator')
    persistDemo(demo)
    return demo
  }, [persistDemo])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    }
    persistDemo(null)
  }, [persistDemo])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isSupabaseConfigured,
      signIn,
      signUp,
      signInDemo,
      signOut,
    }),
    [user, loading, signIn, signUp, signInDemo, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * `true` when both env vars are present. When false the app transparently
 * falls back to the local demo adapter in `src/lib/db.js`, so every screen
 * remains fully testable before a backend is connected.
 */
export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('your-project-ref') && !anonKey.includes('your-anon'),
)

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null

export default supabase

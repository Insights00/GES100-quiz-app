// ─── Auth helpers ──────────────────────────────────────────────────────────
// Wraps Supabase Auth so the rest of the app never imports @supabase directly.

import { supabase } from './supabase.js'

/* ── sign up ── */
export async function signUp({ fullName, faculty, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, faculty },   // stored in auth.users.raw_user_meta_data
      emailRedirectTo: `${location.origin}/app/`,
    }
  })
  if (error) throw error

  // The trigger (see migration) will auto-create the profiles row.
  // But we upsert here as a safety net in case the trigger hasn't fired yet.
  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      full_name: fullName,
      faculty,
      email,
    }, { onConflict: 'id' })
  }

  return data
}

/* ── sign in ── */
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

/* ── sign out ── */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

/* ── get current session (works across refreshes) ── */
export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

/* ── get the profile row for the logged-in user ── */
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

/* ── send a password-reset email ── */
export async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${location.origin}/app/?reset=1`,
  })
  if (error) throw error
}

/* ── listen for auth state changes (login / logout / token refresh) ── */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((_event, session) => callback(session))
}

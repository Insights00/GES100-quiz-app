// ─── Supabase client ───────────────────────────────────────────────────────
// Replace the two placeholder values below with your actual Supabase project
// URL and anon/public key (found in Supabase → Project Settings → API).
//
// IMPORTANT: these are PUBLIC keys — the anon key is safe to ship in the
// browser as long as Row Level Security is enabled on every table.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const SUPABASE_URL  = 'YOUR_SUPABASE_URL'   // e.g. https://xyzxyz.supabase.co
const SUPABASE_ANON = 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    persistSession: true,       // keeps the user logged in across page refreshes
    autoRefreshToken: true,     // silently refreshes the JWT before it expires
    detectSessionInUrl: true,   // picks up the magic-link / OAuth callback fragment
  }
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Prevents Next.js from trying to statically pre-render pages
  // that depend on runtime data (auth, redirects, Supabase calls)
  output: 'standalone',
}
module.exports = nextConfig

'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'

// Inner component that uses useSearchParams — must be inside <Suspense>
function CBTPracticeContent() {
  const supabase = createClient()
  const params = useSearchParams()
  const isDemo = params.get('demo') === '1'
  const [hasPaid, setHasPaid] = useState<boolean | null>(null)

  useEffect(() => {
    async function check() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('students').select('has_paid').eq('id', user.id).single()
      setHasPaid(data?.has_paid ?? false)
    }
    check()
  }, [])

  if (hasPaid === null) {
    return (
      <div className="loading-screen" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!hasPaid && !isDemo) {
    return (
      <main className="page-content">
        <div className="page-header">
          <h1 className="page-title">CBT Practice</h1>
        </div>
        <div style={{
          background: 'var(--white)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '2rem', textAlign: 'center'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔒</div>
          <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Premium Access Required</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
            Unlimited CBT practice is available to students with full access.
          </p>
          <button className="btn-primary" style={{ maxWidth: 220 }}>Get Premium Access</button>
        </div>
      </main>
    )
  }

  return (
    <main className="page-content">
      <div className="page-header">
        <h1 className="page-title">{isDemo && !hasPaid ? 'Free Demo Test' : 'CBT Practice'}</h1>
        <p className="page-subtitle">
          {isDemo && !hasPaid
            ? '15 questions · Timed · One attempt'
            : 'Unlimited practice tests across all subjects'}
        </p>
      </div>

      <div style={{
        background: 'var(--white)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '1.75rem', textAlign: 'center'
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📝</div>
        <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Ready to practise?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem', maxWidth: 360, margin: '0 auto 1.25rem' }}>
          Your CBT question bank will appear here. Connect your Supabase questions table to get started.
        </p>
        <button className="btn-primary" style={{ maxWidth: 200, margin: '0 auto' }}>
          Begin Test
        </button>
      </div>
    </main>
  )
}

// Outer page wraps the content in Suspense — required by Next.js 14 for useSearchParams
export default function CBTPracticePage() {
  return (
    <Suspense fallback={
      <div className="loading-screen" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <div className="spinner" />
      </div>
    }>
      <CBTPracticeContent />
    </Suspense>
  )
}

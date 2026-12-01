'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'

export default function TextbookSummariesPage() {
  const supabase = createClient()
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

  if (!hasPaid) {
    return (
      <main className="page-content">
        <div className="page-header">
          <h1 className="page-title">Textbook Summaries</h1>
        </div>
        <div style={{
          background: 'var(--white)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '2rem', textAlign: 'center'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📚</div>
          <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Premium Access Required</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
            All textbook summaries are available to students with full access.
          </p>
          <button className="btn-primary" style={{ maxWidth: 220 }}>Get Premium Access</button>
        </div>
      </main>
    )
  }

  return (
    <main className="page-content">
      <div className="page-header">
        <h1 className="page-title">Textbook Summaries</h1>
        <p className="page-subtitle">Subject-by-subject study guides for your Post-UTME</p>
      </div>

      <div style={{
        background: 'var(--white)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '1.75rem', textAlign: 'center'
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📖</div>
        <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Your study materials</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: 360, margin: '0 auto' }}>
          Your Masterpoints summaries will appear here once connected to your Supabase content table.
        </p>
      </div>
    </main>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { Student } from '@/types'

export default function AccountPage() {
  const supabase = createClient()
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('students').select('*').eq('id', user.id).single()
      if (data) {
        setStudent(data)
      } else {
        setStudent({
          id: user.id,
          full_name: user.user_metadata?.full_name || '',
          email: user.email || '',
          department: user.user_metadata?.department || '',
          has_paid: false,
          demo_used: false,
          created_at: user.created_at,
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="loading-screen" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <div className="spinner" />
      </div>
    )
  }

  return (
    <main className="page-content">
      <div className="page-header">
        <h1 className="page-title">Account</h1>
        <p className="page-subtitle">Your profile and subscription details</p>
      </div>

      <div style={{
        background: 'var(--white)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '1.5rem', marginBottom: '1rem'
      }}>
        <h2 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'var(--body)', fontWeight: 600, marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Profile
        </h2>

        {[
          { label: 'Full name', value: student?.full_name },
          { label: 'Email address', value: student?.email },
          { label: 'Department', value: student?.department || 'Not set' },
        ].map(row => (
          <div key={row.label} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.75rem 0', borderBottom: '1px solid var(--border)'
          }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{row.label}</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: 600 }}>{row.value}</span>
          </div>
        ))}
      </div>

      <div style={{
        background: 'var(--white)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '1.5rem'
      }}>
        <h2 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'var(--body)', fontWeight: 600, marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Subscription
        </h2>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0.75rem 0', borderBottom: '1px solid var(--border)'
        }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Access level</span>
          <span className={`status-badge ${student?.has_paid ? 'badge-active' : 'badge-locked'}`}>
            {student?.has_paid ? 'Premium' : 'Free'}
          </span>
        </div>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0.75rem 0'
        }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Free demo</span>
          <span className={`status-badge ${student?.demo_used ? 'badge-locked' : 'badge-demo'}`}>
            {student?.demo_used ? 'Used' : 'Available'}
          </span>
        </div>

        {!student?.has_paid && (
          <button className="btn-primary" style={{ marginTop: '1rem' }}>
            Get Premium Access
          </button>
        )}
      </div>
    </main>
  )
}

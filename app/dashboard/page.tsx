'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Student } from '@/types'

export default function DashboardPage() {
  const supabase = createClient()
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Try fetching from students table
      const { data } = await supabase
        .from('students')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setStudent(data)
      } else {
        // Fallback to auth metadata
        setStudent({
          id: user.id,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student',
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

  const firstName = student?.full_name?.split(' ')[0] || 'Student'
  const hasPaid = student?.has_paid ?? false
  const demoUsed = student?.demo_used ?? false

  return (
    <main className="page-content">
      {/* Welcome */}
      <div className="welcome-card">
        <p className="welcome-greeting">Good to see you back,</p>
        <h1 className="welcome-name">{firstName} 👋</h1>
        <p className="welcome-sub">
          {hasPaid
            ? 'Your premium access is active. Keep practising!'
            : 'Complete the free demo, then unlock full access.'}
        </p>
      </div>

      {/* Status cards */}
      <div className="status-grid">
        <div className="status-card">
          <p className="status-label">Free Demo Test</p>
          {demoUsed ? (
            <span className="status-badge badge-locked">
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Completed
            </span>
          ) : (
            <span className="status-badge badge-demo">
              Available
            </span>
          )}
        </div>

        <div className="status-card">
          <p className="status-label">Access Status</p>
          {hasPaid ? (
            <span className="status-badge badge-active">
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Premium
            </span>
          ) : (
            <span className="status-badge badge-locked">
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Free only
            </span>
          )}
        </div>
      </div>

      {/* Upgrade banner for free users */}
      {!hasPaid && (
        <div className="upgrade-banner">
          <div className="upgrade-text">
            <h3>Unlock full premium access</h3>
            <p>Get unlimited CBT practice, all textbook summaries, and subject-by-subject study guides.</p>
          </div>
          <button className="upgrade-btn">Get Access</button>
        </div>
      )}

      {/* Quick actions */}
      <h2 className="section-title">What to do next</h2>
      <div className="action-cards">
        {/* Demo / CBT */}
        <div className={`action-card${!hasPaid && demoUsed ? ' locked' : ''}`}>
          <div className="action-card-icon">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
          </div>
          <div>
            <h3>{hasPaid ? 'CBT Practice' : demoUsed ? 'Demo Complete' : 'Start Free Demo'}</h3>
            <p>
              {hasPaid
                ? 'Unlimited past questions and timed practice tests.'
                : demoUsed
                ? 'You\'ve used your free demo. Upgrade to continue.'
                : '15 questions, fully timed — just like the real exam.'}
            </p>
          </div>
          {hasPaid ? (
            <Link href="/dashboard/cbt-practice" className="action-btn action-btn-primary">
              Practice now
            </Link>
          ) : demoUsed ? (
            <span className="action-btn action-btn-locked">Locked</span>
          ) : (
            <Link href="/dashboard/cbt-practice?demo=1" className="action-btn action-btn-primary">
              Start demo
            </Link>
          )}
        </div>

        {/* Textbook Summaries */}
        <div className={`action-card${!hasPaid ? ' locked' : ''}`}>
          <div className="action-card-icon">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div>
            <h3>Textbook Summaries</h3>
            <p>
              {hasPaid
                ? 'Concise summaries for all tested subjects.'
                : 'Premium content — unlock with full access.'}
            </p>
          </div>
          {hasPaid ? (
            <Link href="/dashboard/textbook-summaries" className="action-btn action-btn-primary">
              Browse
            </Link>
          ) : (
            <span className="action-btn action-btn-locked">
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ marginRight: 4 }}>
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Premium only
            </span>
          )}
        </div>
      </div>

      {/* Department info */}
      {student?.department && (
        <div style={{
          background: 'var(--white)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '1rem 1.25rem',
          fontSize: '0.875rem',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
        }}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
          </svg>
          Enrolled as: <strong style={{ color: 'var(--navy)' }}>{student.department}</strong>
        </div>
      )}
    </main>
  )
}

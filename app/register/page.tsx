'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { DEPARTMENTS } from '@/types'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()

  const [form, setForm] = useState({
    fullName: '',
    department: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/dashboard')
    })
  }, [])

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setFieldErrors(e => ({ ...e, [field]: '' }))
  }

  function validate() {
    const errors: Record<string, string> = {}
    if (!form.fullName.trim()) errors.fullName = 'Full name is required.'
    else if (form.fullName.trim().split(' ').length < 2) errors.fullName = 'Enter your full name (first and last).'
    if (!form.department) errors.department = 'Please select your faculty / course.'
    if (!form.email.trim()) errors.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email address.'
    if (!form.password) errors.password = 'Password is required.'
    else if (form.password.length < 8) errors.password = 'Password must be at least 8 characters.'
    if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
    else if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
    return errors
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim().toLowerCase(),
      password: form.password,
      options: {
        data: {
          full_name: form.fullName.trim(),
          department: form.department,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message.includes('already registered')
        ? 'This email is already registered. Please log in instead.'
        : signUpError.message)
      setLoading(false)
      return
    }

    // Insert into students table
    if (data.user) {
      await supabase.from('students').upsert({
        id: data.user.id,
        full_name: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department,
        has_paid: false,
        demo_used: false,
      })
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-panel">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'var(--success-bg)', margin: '0 auto 1rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <svg width="28" height="28" fill="none" stroke="var(--success)" strokeWidth="2.5" viewBox="0 0 24 24">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Account created!</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Check your email to confirm your account, then come back to sign in.
              </p>
            </div>
            <Link href="/login" className="btn-primary" style={{ display: 'block', textAlign: 'center', padding: '0.8rem' }}>
              Go to Sign in
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-panel" style={{ maxWidth: 520 }}>
        <div className="auth-card">
          <Link href="/" className="auth-logo">
            <div className="auth-logo-mark">P</div>
            <span className="auth-logo-text">PassGES</span>
          </Link>

          <h1 className="auth-heading">Create your account</h1>
          <p className="auth-subheading">Start preparing for your Post-UTME today.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleRegister} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                className={`form-input${fieldErrors.fullName ? ' error' : ''}`}
                placeholder="e.g. Chioma Obi"
                value={form.fullName}
                onChange={e => update('fullName', e.target.value)}
                autoComplete="name"
                disabled={loading}
              />
              {fieldErrors.fullName && <p className="field-error">{fieldErrors.fullName}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="department">Faculty / Course</label>
              <select
                id="department"
                className={`form-input${fieldErrors.department ? ' error' : ''}`}
                value={form.department}
                onChange={e => update('department', e.target.value)}
                disabled={loading}
              >
                <option value="">Select your course / faculty</option>
                {DEPARTMENTS.map(faculty => (
                  <optgroup key={faculty.faculty} label={faculty.faculty}>
                    {faculty.departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {fieldErrors.department && <p className="field-error">{fieldErrors.department}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className={`form-input${fieldErrors.email ? ' error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                autoComplete="email"
                inputMode="email"
                disabled={loading}
              />
              {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input${fieldErrors.password ? ' error' : ''}`}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide' : 'Show'}>
                  {showPassword ? (
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirm password</label>
              <div className="input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-input${fieldErrors.confirmPassword ? ' error' : ''}`}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button type="button" className="toggle-password" onClick={() => setShowConfirm(v => !v)} aria-label={showConfirm ? 'Hide' : 'Show'}>
                  {showConfirm ? (
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && <p className="field-error">{fieldErrors.confirmPassword}</p>}
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '0.5rem' }}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link href="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

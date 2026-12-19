import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HiSparkles } from 'react-icons/hi2'
import { useAuth } from '../context/AuthContext'

const SUBJECT_OPTIONS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'History']

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', language: 'English' })
  const [subjects, setSubjects] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const toggleSubject = (subject) => {
    setSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, subjects, form.language)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center shadow-glow mb-4">
            <HiSparkles className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-semibold">Learnova <span className="brand-text">AI</span></h1>
          <p className="text-slate-500 text-sm mt-1">Learn Smarter. Grow Faster.</p>
        </div>

        <div className="glass-panel p-8">
          <h2 className="text-xl font-semibold mb-1">Create your account</h2>
          <p className="text-slate-500 text-sm mb-6">
            Tell us a bit about yourself — this is the only time we'll ask.
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Full name</label>
              <input
                required
                className="input-field"
                placeholder="Jordan Lee"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-2 block">Subjects you're studying</label>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_OPTIONS.map((subject) => (
                  <button
                    type="button"
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      subjects.includes(subject)
                        ? 'bg-brand-gradient border-transparent text-white shadow-glow'
                        : 'border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-slate-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-electric-blue hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

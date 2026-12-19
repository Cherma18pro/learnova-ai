import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HiSparkles } from 'react-icons/hi2'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center shadow-glow mb-4">
            <HiSparkles className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-semibold">Learnova <span className="brand-text">AI</span></h1>
          <p className="text-slate-500 text-sm mt-1">Learn Smarter. Grow Faster.</p>
        </div>

        <div className="glass-panel p-8">
          <h2 className="text-xl font-semibold mb-1">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-6">Log in to continue your learning journey.</p>

          {error && (
            <div className="mb-4 text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="text-sm text-slate-500 mt-6 text-center">
            New to Learnova AI?{' '}
            <Link to="/register" className="text-electric-blue hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

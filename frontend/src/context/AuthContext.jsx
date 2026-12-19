import React, { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('learnova_user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('learnova_token'))

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/login', { email, password })
    localStorage.setItem('learnova_token', data.access_token)
    localStorage.setItem('learnova_user', JSON.stringify({ name: data.name, email: data.email }))
    setToken(data.access_token)
    setUser({ name: data.name, email: data.email })
    return data
  }, [])

  const register = useCallback(async (name, email, password, subjects, language) => {
    const { data } = await api.post('/api/register', { name, email, password, subjects, language })
    localStorage.setItem('learnova_token', data.access_token)
    localStorage.setItem('learnova_user', JSON.stringify({ name: data.name, email: data.email }))
    setToken(data.access_token)
    setUser({ name: data.name, email: data.email })
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('learnova_token')
    localStorage.removeItem('learnova_user')
    setToken(null)
    setUser(null)
  }, [])

  const value = { user, token, isAuthenticated: !!token, login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

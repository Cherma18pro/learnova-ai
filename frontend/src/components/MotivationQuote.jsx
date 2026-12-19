import React, { useEffect, useState } from 'react'
import { HiOutlineSparkles } from 'react-icons/hi2'
import api from '../api/axios'

export default function MotivationQuote({ userName }) {
  const [quote, setQuote] = useState(null)

  useEffect(() => {
    api.get('/api/quote').then(({ data }) => setQuote(data)).catch(() => {})
  }, [])

  return (
    <div className="glass-panel p-6 md:p-8 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet/30 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-electric-blue/20 rounded-full blur-3xl animate-float" />
      <div className="relative">
        <div className="flex items-center gap-2 text-electric-blue text-sm font-medium mb-2">
          <HiOutlineSparkles />
          <span>Daily Motivation</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-semibold mb-2">
          Welcome, <span className="brand-text">{userName}</span> 👋
        </h2>
        <p className="text-slate-300 text-base md:text-lg">
          {quote ? `"${quote.quote}"` : 'Loading today\u2019s inspiration...'}
          {quote?.author && <span className="text-slate-500 text-sm"> — {quote.author}</span>}
        </p>
      </div>
    </div>
  )
}

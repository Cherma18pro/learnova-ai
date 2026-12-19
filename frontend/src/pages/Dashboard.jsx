import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineDocumentText,
  HiOutlineAcademicCap,
  HiOutlineCalendarDays,
} from 'react-icons/hi2'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import GlassCard from '../components/GlassCard'
import MotivationQuote from '../components/MotivationQuote'

const QUICK_LINKS = [
  { to: '/chatbot', label: 'Ask a Doubt', icon: HiOutlineChatBubbleLeftRight, desc: 'Get instant AI explanations' },
  { to: '/notes', label: 'Summarize Notes', icon: HiOutlineDocumentText, desc: 'Upload & chat with your notes' },
  { to: '/quiz', label: 'Generate Quiz', icon: HiOutlineAcademicCap, desc: 'Practice with AI-made questions' },
  { to: '/planner', label: 'Plan My Study', icon: HiOutlineCalendarDays, desc: 'Build a personalized schedule' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/api/dashboard').then(({ data }) => setStats(data)).catch(() => {})
  }, [])

  const statCards = [
    { label: 'Questions Asked', value: stats?.questions_asked ?? '—' },
    { label: 'Notes Uploaded', value: stats?.notes_uploaded ?? '—' },
    { label: 'Quizzes Taken', value: stats?.quizzes_taken ?? '—' },
    { label: 'Avg. Quiz Score', value: stats?.average_quiz_score != null ? `${stats.average_quiz_score}%` : '—' },
  ]

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <MotivationQuote userName={user?.name} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <GlassCard key={s.label}>
            <p className="text-2xl font-semibold brand-text">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Jump back in</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {QUICK_LINKS.map(({ to, label, icon: Icon, desc }) => (
            <Link key={to} to={to}>
              <GlassCard className="hover:border-electric-blue/40 hover:-translate-y-0.5 transition-all duration-200 h-full">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-brand-gradient/20 border border-white/10 flex items-center justify-center text-electric-blue text-xl shrink-0">
                    <Icon />
                  </div>
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-sm text-slate-500">{desc}</p>
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

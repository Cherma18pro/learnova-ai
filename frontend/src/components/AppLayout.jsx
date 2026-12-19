import React from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  HiOutlineSquares2X2,
  HiOutlineChatBubbleLeftRight,
  HiOutlineDocumentText,
  HiOutlineAcademicCap,
  HiOutlineCalendarDays,
  HiOutlineArrowRightOnRectangle,
  HiSparkles,
} from 'react-icons/hi2'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: HiOutlineSquares2X2 },
  { to: '/chatbot', label: 'AI Doubt Solver', icon: HiOutlineChatBubbleLeftRight },
  { to: '/notes', label: 'Notes Assistant', icon: HiOutlineDocumentText },
  { to: '/quiz', label: 'Quiz Generator', icon: HiOutlineAcademicCap },
  { to: '/planner', label: 'Study Planner', icon: HiOutlineCalendarDays },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-white/10 p-5 gap-6">
        <div className="flex items-center gap-2 px-2">
          <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-glow">
            <HiSparkles className="text-white text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-none">Learnova <span className="brand-text">AI</span></h1>
            <p className="text-[11px] text-slate-500 mt-0.5">Learn Smarter. Grow Faster.</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              <Icon className="text-lg shrink-0" />
              <span className="text-sm">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="glass-card p-3 mb-3">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="nav-link w-full">
            <HiOutlineArrowRightOnRectangle className="text-lg" />
            <span className="text-sm">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}

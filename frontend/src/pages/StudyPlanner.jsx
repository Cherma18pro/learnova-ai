import React, { useState } from 'react'
import { HiOutlineCalendarDays } from 'react-icons/hi2'
import api from '../api/axios'
import GlassCard from '../components/GlassCard'

const SUBJECT_OPTIONS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'History']

export default function StudyPlanner() {
  const [examDate, setExamDate] = useState('')
  const [subjects, setSubjects] = useState([])
  const [hoursPerDay, setHoursPerDay] = useState(2)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState(null)
  const [error, setError] = useState('')

  const toggleSubject = (s) => {
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const generatePlan = async (e) => {
    e.preventDefault()
    if (!examDate || subjects.length === 0) return
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/api/study-plan/create', {
        exam_date: examDate,
        subjects,
        hours_per_day: Number(hoursPerDay),
      })
      setPlan(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not generate a study plan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Personalized Study Planner</h2>
        <p className="text-slate-500 text-sm">Set your exam date and subjects — get a day-by-day schedule.</p>
      </div>

      <GlassCard>
        <form onSubmit={generatePlan} className="flex flex-col gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Exam date</label>
              <input
                type="date"
                required
                className="input-field"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Study hours per day</label>
              <input
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                className="input-field"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-400 mb-2 block">Subjects</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => toggleSubject(s)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    subjects.includes(s)
                      ? 'bg-brand-gradient border-transparent text-white shadow-glow'
                      : 'border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading || !examDate || subjects.length === 0} className="btn-primary">
            {loading ? 'Building your plan...' : 'Generate Study Plan'}
          </button>
        </form>
        {error && <p className="text-sm text-red-300 mt-3">{error}</p>}
      </GlassCard>

      {plan && (
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <HiOutlineCalendarDays className="text-electric-blue text-xl" />
            <h3 className="font-medium">Your Schedule — exam on {plan.exam_date}</h3>
          </div>
          <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto">
            {plan.daily_schedule.map((day, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-sm font-medium text-electric-blue mb-2">
                  Day {day.day}{day.date ? ` — ${day.date}` : ''}
                </p>
                <ul className="text-sm text-slate-300 flex flex-col gap-1">
                  {(day.subjects || []).map((s, j) => (
                    <li key={j}>
                      • <span className="font-medium">{s.subject}</span>
                      {s.topic ? ` — ${s.topic}` : ''} ({s.hours}h)
                    </li>
                  ))}
                </ul>
                {day.notes && <p className="text-xs text-slate-500 mt-2">{day.notes}</p>}
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}

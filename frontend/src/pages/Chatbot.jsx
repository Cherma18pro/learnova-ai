import React, { useEffect, useRef, useState } from 'react'
import { HiOutlinePaperAirplane, HiSparkles } from 'react-icons/hi2'
import api from '../api/axios'
import GlassCard from '../components/GlassCard'

export default function Chatbot() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    api.get('/api/chat/history').then(({ data }) => {
      const formatted = data.flatMap((c) => [
        { role: 'user', text: c.question },
        { role: 'ai', text: c.answer },
      ])
      setMessages(formatted)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e) => {
    e.preventDefault()
    const question = input.trim()
    if (!question || loading) return

    setMessages((prev) => [...prev, { role: 'user', text: question }])
    setInput('')
    setLoading(true)

    try {
      const { data } = await api.post('/api/chat', { question })
      setMessages((prev) => [...prev, { role: 'ai', text: data.answer }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: err.response?.data?.detail || 'Something went wrong. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">AI Doubt Solver</h2>
        <p className="text-slate-500 text-sm">Ask any academic question — get simple, step-by-step explanations.</p>
      </div>

      <GlassCard className="flex-1 flex flex-col overflow-hidden p-0">
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {messages.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 gap-3">
              <div className="w-14 h-14 rounded-2xl bg-brand-gradient/20 border border-white/10 flex items-center justify-center text-electric-blue text-2xl">
                <HiSparkles />
              </div>
              <p>Ask me anything — math, science, history, coding, you name it.</p>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-brand-gradient text-white rounded-br-sm'
                    : 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm text-slate-400">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="border-t border-white/10 p-3 flex gap-2">
          <input
            className="input-field"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary shrink-0 px-4">
            <HiOutlinePaperAirplane className="text-lg" />
          </button>
        </form>
      </GlassCard>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { HiOutlineCloudArrowUp, HiOutlineDocumentText, HiOutlinePaperAirplane } from 'react-icons/hi2'
import api from '../api/axios'
import GlassCard from '../components/GlassCard'

export default function NotesSummarizer() {
  const [notes, setNotes] = useState([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [selectedNote, setSelectedNote] = useState(null)
  const [question, setQuestion] = useState('')
  const [qaLoading, setQaLoading] = useState(false)
  const [qaHistory, setQaHistory] = useState([])

  const loadNotes = () => {
    api.get('/api/notes').then(({ data }) => setNotes(data)).catch(() => {})
  }

  useEffect(loadNotes, [])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const { data } = await api.post('/api/notes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setNotes((prev) => [data, ...prev])
      setSelectedNote(data)
      setQaHistory([])
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Please try a different file.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const askQuestion = async (e) => {
    e.preventDefault()
    if (!question.trim() || !selectedNote || qaLoading) return
    const q = question.trim()
    setQuestion('')
    setQaLoading(true)
    setQaHistory((prev) => [...prev, { role: 'user', text: q }])
    try {
      const { data } = await api.post('/api/notes/query', { note_id: selectedNote.note_id, question: q })
      setQaHistory((prev) => [...prev, { role: 'ai', text: data.answer }])
    } catch (err) {
      setQaHistory((prev) => [...prev, { role: 'ai', text: err.response?.data?.detail || 'Something went wrong.' }])
    } finally {
      setQaLoading(false)
    }
  }

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Notes Summarizer & RAG Assistant</h2>
        <p className="text-slate-500 text-sm">Upload a PDF or DOCX — get an instant summary and ask questions about it.</p>
      </div>

      <GlassCard>
        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-white/15 rounded-xl py-10 cursor-pointer hover:border-electric-blue/40 transition-all">
          <HiOutlineCloudArrowUp className="text-3xl text-electric-blue" />
          <p className="text-sm text-slate-300">{uploading ? 'Uploading & summarizing...' : 'Click to upload a PDF or DOCX file'}</p>
          <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
        {error && <p className="text-sm text-red-300 mt-3">{error}</p>}
      </GlassCard>

      <div className="grid md:grid-cols-3 gap-6">
        <GlassCard className="md:col-span-1 max-h-[420px] overflow-y-auto">
          <h3 className="font-medium mb-3 text-sm text-slate-400">Your Notes</h3>
          <div className="flex flex-col gap-2">
            {notes.length === 0 && <p className="text-sm text-slate-500">No notes uploaded yet.</p>}
            {notes.map((n) => (
              <button
                key={n.note_id}
                onClick={() => { setSelectedNote(n); setQaHistory([]) }}
                className={`text-left rounded-xl p-3 border transition-all ${
                  selectedNote?.note_id === n.note_id
                    ? 'border-electric-blue/50 bg-electric-blue/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <HiOutlineDocumentText className="text-electric-blue shrink-0" />
                  <span className="text-sm truncate">{n.file_name}</span>
                </div>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="md:col-span-2 flex flex-col">
          {!selectedNote ? (
            <p className="text-sm text-slate-500">Select a note to view its summary and ask questions.</p>
          ) : (
            <>
              <h3 className="font-medium mb-2">{selectedNote.file_name}</h3>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto mb-4">
                {selectedNote.summary}
              </div>

              <h4 className="text-sm text-slate-400 mb-2">Ask questions from this note</h4>
              <div className="flex flex-col gap-2 max-h-52 overflow-y-auto mb-3">
                {qaHistory.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                        m.role === 'user'
                          ? 'bg-brand-gradient text-white'
                          : 'bg-white/5 border border-white/10 text-slate-200'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={askQuestion} className="flex gap-2">
                <input
                  className="input-field"
                  placeholder="Ask a question about this note..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" disabled={qaLoading || !question.trim()} className="btn-primary shrink-0 px-4">
                  <HiOutlinePaperAirplane className="text-lg" />
                </button>
              </form>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  )
}

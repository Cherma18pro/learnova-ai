import React, { useState } from 'react'
import { HiOutlineAcademicCap } from 'react-icons/hi2'
import api from '../api/axios'
import GlassCard from '../components/GlassCard'

export default function QuizGenerator() {
  const [topic, setTopic] = useState('')
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState('medium')
  const [loading, setLoading] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const generate = async (e) => {
    e.preventDefault()
    if (!topic.trim()) return
    setError('')
    setLoading(true)
    setResult(null)
    setAnswers({})
    try {
      const { data } = await api.post('/api/quiz/generate', {
        topic,
        num_questions: Number(numQuestions),
        difficulty,
      })
      setQuiz(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not generate quiz. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitQuiz = async () => {
    if (!quiz) return
    const { data } = await api.post(`/api/quiz/${quiz.quiz_id}/submit`, answers)
    setResult(data)
  }

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">AI Quiz Generator</h2>
        <p className="text-slate-500 text-sm">Generate topic-based practice quizzes and self-evaluate instantly.</p>
      </div>

      <GlassCard>
        <form onSubmit={generate} className="grid sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-400 mb-1 block">Topic</label>
            <input
              className="input-field"
              placeholder="e.g. Newton's Laws of Motion"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Questions</label>
            <input
              type="number"
              min={1}
              max={20}
              className="input-field"
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Difficulty</label>
            <select className="input-field" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <button type="submit" disabled={loading || !topic.trim()} className="btn-primary sm:col-span-4">
            {loading ? 'Generating...' : 'Generate Quiz'}
          </button>
        </form>
        {error && <p className="text-sm text-red-300 mt-3">{error}</p>}
      </GlassCard>

      {quiz && (
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <HiOutlineAcademicCap className="text-electric-blue text-xl" />
            <h3 className="font-medium">{quiz.topic}</h3>
          </div>

          <div className="flex flex-col gap-5">
            {quiz.questions.map((q, i) => (
              <div key={i} className="border-b border-white/10 pb-4 last:border-0">
                <p className="text-sm font-medium mb-2">
                  {i + 1}. {q.question}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt}
                      className={`text-sm rounded-xl px-3 py-2 border cursor-pointer transition-all ${
                        answers[i] === opt
                          ? 'border-electric-blue/50 bg-electric-blue/10'
                          : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${i}`}
                        className="hidden"
                        checked={answers[i] === opt}
                        onChange={() => setAnswers((prev) => ({ ...prev, [i]: opt }))}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
                {result && (
                  <p className={`text-xs mt-2 ${answers[i] === q.correct_answer ? 'text-emerald-400' : 'text-red-300'}`}>
                    Correct answer: {q.correct_answer} {q.explanation ? `— ${q.explanation}` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>

          {!result ? (
            <button onClick={submitQuiz} className="btn-primary mt-4">Submit Quiz</button>
          ) : (
            <div className="mt-4 glass-card p-4">
              <p className="text-lg font-semibold brand-text">
                Score: {result.score}% ({result.correct}/{result.total})
              </p>
            </div>
          )}
        </GlassCard>
      )}
    </div>
  )
}

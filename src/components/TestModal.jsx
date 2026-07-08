import React, { useState } from 'react'
import { X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'

const letterColor = (l) => {
  if (l === 'A') return 'var(--color-accent)'
  if (l === 'B') return '#3b82f6'
  if (l === 'C') return 'var(--color-amber)'
  return 'var(--color-danger)'
}

const getLetter = (s) => {
  if (s >= 86) return 'A'
  if (s >= 71) return 'B'
  if (s >= 56) return 'C'
  if (s >= 41) return 'D'
  return 'F'
}

const TestModal = ({ test, onClose, onSubmit }) => {
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!test) return null

  const questions = test.questions || []

  const handleSubmit = async () => {
    let correct = 0
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++
    })
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 0
    const letter = getLetter(score)
    
    setSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(test.id, answers, score)
      }
      setResult({ score, letter, correct, total: questions.length })
    } catch (e) {
      console.error('Test submit error:', e)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
    }}>
      <div className="edu-card fade-in" style={{
        width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto',
        position: 'relative', border: '1px solid var(--color-border)'
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16, background: 'none', border: 'none',
          color: 'var(--color-text-muted)', cursor: 'pointer'
        }}>
          <X size={24} />
        </button>

        {!result ? (
          <div className="space-y-6">
            <div>
              <h2 style={{ fontFamily: 'Syne', fontSize: 24, color: 'var(--color-text)', marginBottom: 4 }}>
                📝 {test.title}
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                {test.subject} • {questions.length} ta savol
              </p>
            </div>

            <div className="space-y-8">
              {questions.map((q, qi) => (
                <div key={qi}>
                  <p style={{ color: 'var(--color-text)', fontWeight: 600, marginBottom: 16, fontSize: 16 }}>
                    {qi + 1}. {q.q}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {q.options.map((opt, oi) => (
                      <button key={oi} onClick={() => setAnswers(a => ({ ...a, [qi]: oi }))}
                        style={{
                          padding: '12px 16px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                          border: `2px solid ${answers[qi] === oi ? 'var(--color-accent)' : 'var(--color-border)'}`,
                          background: answers[qi] === oi ? 'rgba(34,197,94,0.1)' : 'var(--color-surface)',
                          color: 'var(--color-text)', fontSize: 15, transition: 'all 0.2s',
                        }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 24, height: 24, borderRadius: '50%', border: '2px solid currentColor',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700
                          }}>
                            {String.fromCharCode(65 + oi)}
                          </div>
                          {opt}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
              <button className="edu-btn edu-btn-accent" onClick={handleSubmit} disabled={submitting || Object.keys(answers).length < questions.length}
                style={{ flex: 1, justifyContent: 'center' }}>
                {submitting ? <Loader2 className="animate-spin" /> : 'Yakunlash'}
              </button>
              <button className="edu-btn edu-btn-outline" onClick={onClose}>Bekor qilish</button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 80, marginBottom: 20 }}>
              {result.score >= 86 ? '🎉' : result.score >= 70 ? '👍' : '📚'}
            </div>
            <h2 style={{ fontFamily: 'Syne', fontSize: 32, color: letterColor(result.letter), marginBottom: 12 }}>
              {result.score}%
            </h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: letterColor(result.letter) + '22', color: letterColor(result.letter), padding: '6px 20px', borderRadius: 999, fontWeight: 800, fontSize: 18, marginBottom: 24 }}>
              Baho: {result.letter}
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 16, marginBottom: 32 }}>
              {result.correct} / {result.total} ta to'g'ri javob topdingiz
            </p>
            <button className="edu-btn edu-btn-accent" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
              Yopish
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default TestModal

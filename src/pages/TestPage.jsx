import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, ChevronLeft, ChevronRight, Bookmark, Flag, Loader2, CheckCircle2 } from 'lucide-react'

const getLetter = (s) => {
  if (s >= 86) return 'A'
  if (s >= 71) return 'B'
  if (s >= 56) return 'C'
  if (s >= 41) return 'D'
  return 'F'
}

const letterColor = (l) => {
  if (l === 'A') return '#22c55e'
  if (l === 'B') return '#3b82f6'
  if (l === 'C') return '#f59e0b'
  return '#ef4444'
}

const TestPage = () => {
  const { testId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { allTests, submitLessonTest } = useApp()

  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [marked, setMarked] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])

  const test = allTests.find(t => String(t.id) === testId)
  const questions = test?.questions || []
  const q = questions[current]
  const answered = Object.keys(answers).length
  const total = questions.length

  useEffect(() => {
    const onKey = (e) => {
      if (result) return
      if (e.key === 'ArrowRight' && current < total - 1) setCurrent(c => c + 1)
      if (e.key === 'ArrowLeft' && current > 0) setCurrent(c => c - 1)
      if (e.key === 'b' || e.key === 'B') setMarked(m => ({ ...m, [current]: !m[current] }))
      if (e.key >= '1' && e.key <= '4') {
        const idx = parseInt(e.key) - 1
        if (idx < (q?.options?.length || 0)) setAnswers(a => ({ ...a, [current]: idx }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, total, result, q])

  const handleSubmit = async () => {
    if (answered < total) {
      const unanswered = questions.findIndex((_, i) => answers[i] === undefined)
      if (unanswered !== -1) {
        setCurrent(unanswered)
        return
      }
    }
    setSubmitting(true)
    let correct = 0
    questions.forEach((qq, i) => { if (answers[i] === qq.answer) correct++ })
    const score = total ? Math.round((correct / total) * 100) : 0

    if (test?.id && !String(test.id).startsWith('test_')) {
      try { await submitLessonTest(test.id, answers) } catch {}
    }
    setSubmitting(false)
    setResult({ score, letter: getLetter(score), correct, total })
  }

  if (!test) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-primary)', color: 'var(--color-text)' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-accent)', marginBottom: 12 }} />
          <p>Test yuklanmoqda...</p>
        </div>
      </div>
    )
  }

  if (result) {
    const lc = letterColor(result.letter)
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 20, padding: isMobile ? 32 : 48, maxWidth: 480, width: '100%', textAlign: 'center', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>
            {result.score >= 86 ? '🎉' : result.score >= 70 ? '👍' : result.score >= 50 ? '📚' : '💪'}
          </div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 48, fontWeight: 800, color: lc, margin: '0 0 8px' }}>
            {result.score}%
          </h2>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: lc + '18', color: lc, padding: '6px 24px', borderRadius: 999, fontWeight: 800, fontSize: 20, marginBottom: 16 }}>
            Baho: {result.letter}
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 16, margin: '0 0 8px' }}>
            {result.correct} / {result.total} ta to'g'ri javob
          </p>
          <p style={{ color: 'var(--color-text)', fontSize: 15, fontWeight: 600, margin: '0 0 32px' }}>
            {test.title}
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => navigate(-1)} style={{
              flex: 1, padding: '14px 20px', borderRadius: 12, border: '2px solid var(--color-border)',
              background: 'transparent', color: 'var(--color-text)', fontSize: 15, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
            }}>
              Orqaga
            </button>
            <button onClick={() => { setResult(null); setAnswers({}); setMarked({}); setCurrent(0) }} style={{
              flex: 1, padding: '14px 20px', borderRadius: 12, border: 'none',
              background: 'var(--color-accent)', color: '#fff', fontSize: 15, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
            }}>
              Qayta topshirish
            </button>
          </div>
        </div>
      </div>
    )
  }

  const progress = total ? Math.round((answered / total) * 100) : 0

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-primary)' }}>
      {/* ── Top header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12,
        padding: isMobile ? '10px 12px' : '10px 20px',
        background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
      }}>
        <button onClick={() => navigate(-1)} style={{
          display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
          color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: 600,
          fontFamily: 'DM Sans, sans-serif', padding: '6px 4px', borderRadius: 8, flexShrink: 0,
        }}>
          <ArrowLeft size={18} /> {!isMobile && 'Chiqish'}
        </button>

        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontSize: isMobile ? 14 : 17, fontWeight: 800,
          color: 'var(--color-text)', margin: 0, flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {test.title}
        </h1>

        {!isMobile && test.subject && (
          <span style={{
            background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)',
            padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700,
            whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            {test.subject}
          </span>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600 }}>
            {answered}/{total}
          </span>
          <div style={{ width: isMobile ? 40 : 100, height: 5, borderRadius: 999, background: 'var(--color-border)', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-accent)', borderRadius: 999, transition: 'width 0.3s' }} />
          </div>
        </div>

        <button onClick={handleSubmit} disabled={submitting} style={{
          padding: isMobile ? '7px 14px' : '8px 20px', borderRadius: 10, border: 'none',
          background: answered === total ? 'var(--color-accent)' : 'var(--color-border)',
          color: answered === total ? '#fff' : 'var(--color-text-muted)',
          fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
          flexShrink: 0, transition: 'all 0.2s',
        }}>
          {submitting ? <Loader2 size={16} className="animate-spin" /> : 'Yakunlash'}
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* ── Left sidebar: question grid ── */}
        {!isMobile && (
          <div style={{
            width: 220, flexShrink: 0, background: 'var(--color-surface)',
            borderRight: '1px solid var(--color-border)', padding: 16,
            display: 'flex', flexDirection: 'column', overflowY: 'auto',
          }}>
            <h3 style={{
              fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700,
              color: 'var(--color-text)', margin: '0 0 4px',
            }}>
              {test.title}
            </h3>
            {test.subject && (
              <p style={{ fontSize: 12, color: 'var(--color-accent)', margin: '0 0 16px', fontWeight: 600 }}>
                {test.subject}
              </p>
            )}

            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Savollar ({total})
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, marginBottom: 20 }}>
              {questions.map((_, i) => {
                const isCurrent = i === current
                const isAnswered = answers[i] !== undefined
                const isMarked = marked[i]
                let bg = 'var(--color-card)'
                let color = 'var(--color-text-muted)'
                let border = '2px solid var(--color-border)'
                if (isCurrent) { bg = 'var(--color-text)'; color = 'var(--color-primary)'; border = '2px solid var(--color-text)' }
                else if (isMarked) { bg = '#f59e0b22'; color = '#f59e0b'; border = '2px solid #f59e0b' }
                else if (isAnswered) { bg = 'rgba(34,197,94,0.15)'; color = 'var(--color-accent)'; border = '2px solid var(--color-accent)' }
                return (
                  <button key={i} onClick={() => setCurrent(i)} style={{
                    width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, cursor: 'pointer', background: bg, color, border,
                    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s',
                  }}>
                    {i + 1}
                  </button>
                )
              })}
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, color: 'var(--color-text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--color-text)' }} /> Joriy
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(34,197,94,0.4)' }} /> Javob berilgan
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: '#f59e0b44' }} /> Belgilangan
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--color-card)', border: '1px solid var(--color-border)' }} /> Javobsiz
              </div>
            </div>
          </div>
        )}

        {/* ── Main content ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Question area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: isMobile ? 16 : 32 }}>
            {q && (
              <div style={{ maxWidth: 720, margin: '0 auto' }}>
                {/* Question header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--color-accent)', color: '#fff', fontSize: 18, fontWeight: 800, fontFamily: 'Syne, sans-serif',
                      flexShrink: 0,
                    }}>
                      {current + 1}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>
                        {current + 1} / {total} savol
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setMarked(m => ({ ...m, [current]: !m[current] }))} style={{
                      display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', borderRadius: 8,
                      border: '1px solid var(--color-border)', background: marked[current] ? '#f59e0b18' : 'transparent',
                      color: marked[current] ? '#f59e0b' : 'var(--color-text-muted)', cursor: 'pointer',
                      fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
                    }}>
                      <Bookmark size={14} fill={marked[current] ? '#f59e0b' : 'none'} /> Belgilash
                    </button>
                  </div>
                </div>

                {/* Question text */}
                <p style={{
                  fontSize: isMobile ? 17 : 19, fontWeight: 600, color: 'var(--color-text)',
                  lineHeight: 1.6, marginBottom: 28, fontFamily: 'DM Sans, sans-serif',
                }}>
                  {q.q}
                </p>

                {/* Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {q.options.map((opt, oi) => {
                    const selected = answers[current] === oi
                    const letter = String.fromCharCode(65 + oi)
                    return (
                      <button key={oi} onClick={() => setAnswers(a => ({ ...a, [current]: oi }))} style={{
                        display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px',
                        borderRadius: 14, textAlign: 'left', cursor: 'pointer',
                        border: `2px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
                        background: selected ? 'rgba(34,197,94,0.08)' : 'var(--color-surface)',
                        color: 'var(--color-text)', fontSize: 15, transition: 'all 0.2s',
                        fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5,
                      }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: selected ? 'var(--color-accent)' : 'var(--color-card)',
                          color: selected ? '#fff' : 'var(--color-text-muted)',
                          fontSize: 14, fontWeight: 700, border: selected ? 'none' : '1.5px solid var(--color-border)',
                          transition: 'all 0.2s',
                        }}>
                          {letter}
                        </div>
                        <span style={{ paddingTop: 4 }}>{opt}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Bottom bar ── */}
          <div style={{
            padding: isMobile ? '10px 12px' : '10px 32px',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>
              Savol <strong>{current + 1}</strong> / {total}
              {!isMobile && <span style={{ marginLeft: 12 }}>Klaviatura: 1-4 javob, ←→ navigatsiya, B belgilash</span>}
            </p>

            {/* Mobile question dots */}
            {isMobile && (
              <div style={{ display: 'flex', gap: 4, position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
                {questions.map((_, i) => (
                  <button key={i} onClick={() => setCurrent(i)} style={{
                    width: i === current ? 20 : 8, height: 8, borderRadius: 4,
                    background: i === current ? 'var(--color-accent)' : answers[i] !== undefined ? 'rgba(34,197,94,0.4)' : 'var(--color-border)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.2s', padding: 0,
                  }} />
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{
                display: 'flex', alignItems: 'center', gap: 4, padding: '8px 14px', borderRadius: 10,
                border: '1.5px solid var(--color-border)', background: 'transparent',
                color: current === 0 ? 'var(--color-border)' : 'var(--color-text-muted)',
                cursor: current === 0 ? 'default' : 'pointer', fontSize: 13, fontWeight: 600,
                fontFamily: 'DM Sans, sans-serif',
              }}>
                <ChevronLeft size={16} /> {!isMobile && 'Oldingi'}
              </button>
              <button onClick={() => {
                if (current < total - 1) setCurrent(c => c + 1)
                else handleSubmit()
              }} style={{
                display: 'flex', alignItems: 'center', gap: 4, padding: '8px 14px', borderRadius: 10,
                border: 'none',
                background: current === total - 1 ? 'var(--color-accent)' : 'var(--color-text)',
                color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                fontFamily: 'DM Sans, sans-serif',
              }}>
                {current === total - 1 ? (isMobile ? 'Yakunlash' : 'Yakunlash') : (isMobile ? '' : 'Keyingi')}
                {current < total - 1 && <ChevronRight size={16} />}
                {current === total - 1 && <CheckCircle2 size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TestPage

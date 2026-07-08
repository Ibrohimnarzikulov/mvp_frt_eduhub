import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import FileUpload from '../../components/FileUpload'
import toast from 'react-hot-toast'

const subjects = ['Frontend', 'Backend', 'Mobile', 'Matematika', 'Fizika', 'Kimyo', 'Biologiya', 'Tarix', 'Ingliz tili', 'Kompyuter Savodxonligi']
const types    = ['IT', 'School']

const emptyQuestion = () => ({ q: '', options: ['', '', '', ''], answer: 0 })
const initQuestions = () => Array.from({ length: 5 }, emptyQuestion)

const getLetter = (s) => {
  if (s >= 86) return 'A'
  if (s >= 71) return 'B'
  if (s >= 56) return 'C'
  if (s >= 41) return 'D'
  return 'F'
}

const TeacherDashboard = () => {
  const { user }     = useAuth()
  const { allTests: tests, allUsers, allScores, addTest, saveScore, appLoading } = useApp()

  // Create test form
  const [testForm, setTestForm] = useState({
    title: '', subject: subjects[0], type: 'IT',
    date: new Date().toISOString().split('T')[0],
  })
  const [questions, setQuestions] = useState(initQuestions())
  const [creating, setCreating]   = useState(false)

  // Grade form
  const [selTest, setSelTest]     = useState('')
  const [selStudent, setSelStudent] = useState('')
  const [gradeVal, setGradeVal]   = useState('')
  const [grading, setGrading]     = useState(false)

  const students = allUsers.filter(u => u.role === 'student')

  const updateQ = (qi, field, val) => {
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qi) return q
      if (field === 'options') return q
      return { ...q, [field]: val }
    }))
  }
  const updateOpt = (qi, oi, val) => {
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qi) return q
      const opts = [...q.options]; opts[oi] = val
      return { ...q, options: opts }
    }))
  }

  const handleCreateTest = async (e) => {
    e.preventDefault()
    if (!testForm.title.trim()) { toast.error("Test nomini kiriting"); return }
    const incomplete = questions.some(q => !q.q.trim() || q.options.some(o => !o.trim()))
    if (incomplete) { toast.error("Barcha savol va javoblarni to'ldiring"); return }
    setCreating(true)
    try {
      const res = await addTest({ ...testForm, questions, created_by: user.id })
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success("Test muvaffaqiyatli yaratildi! 🎉")
        setTestForm({ title: '', subject: subjects[0], type: 'IT', date: new Date().toISOString().split('T')[0] })
        setQuestions(initQuestions())
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleGrade = async (e) => {
    e.preventDefault()
    const score = Number(gradeVal)
    if (isNaN(score) || score < 0 || score > 100) { toast.error("Ball 0–100 oralig'ida bo'lishi kerak"); return }
    if (!selTest || !selStudent) { toast.error("Test va o'quvchini tanlang"); return }
    setGrading(true)
    try {
      const res = await saveScore(selStudent, selTest, score)
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success(`Ball saqlandi: ${score}% (${getLetter(score)}) ✅`)
        setGradeVal('')
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setGrading(false)
    }
  }

  if (appLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
      <p style={{ color: 'var(--color-text-muted)' }}>Yuklanmoqda...</p>
    </div>
  )

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          👨‍🏫 O'qituvchi Paneli
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Testlar yaratish va o'quvchilarni baholash</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Create test */}
        <div className="edu-card">
          <h2 style={{ fontFamily: 'Syne', fontSize: 18, color: 'var(--color-text)', marginBottom: 20 }}>
            ➕ Test yaratish
          </h2>
          <form onSubmit={handleCreateTest} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Test nomi</label>
              <input className="edu-input" placeholder="Test nomi..." value={testForm.title}
                onChange={e => setTestForm(p => ({ ...p, title: e.target.value }))} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Fan</label>
                <select className="edu-input" value={testForm.subject}
                  onChange={e => setTestForm(p => ({ ...p, subject: e.target.value }))}>
                  {subjects.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Tur</label>
                <select className="edu-input" value={testForm.type}
                  onChange={e => setTestForm(p => ({ ...p, type: e.target.value }))}>
                  {types.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Sana</label>
              <input className="edu-input" type="date" value={testForm.date}
                onChange={e => setTestForm(p => ({ ...p, date: e.target.value }))} />
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 14 }}>
              <p style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 700, color: 'var(--color-text)', marginBottom: 14 }}>
                📝 Savollar (5 ta)
              </p>
              {questions.map((q, qi) => (
                <div key={qi} style={{ background: 'var(--color-surface)', borderRadius: 10, padding: 14, marginBottom: 12, border: '1px solid var(--color-border)' }}>
                  <p style={{ color: 'var(--color-accent)', fontSize: 12, fontWeight: 700, margin: '0 0 8px' }}>
                    {qi + 1}-savol
                  </p>
                  <input className="edu-input" placeholder="Savol matni..." value={q.q}
                    onChange={e => updateQ(qi, 'q', e.target.value)}
                    style={{ marginBottom: 10, fontSize: 13 }} />
                  {q.options.map((opt, oi) => (
                    <div key={oi} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'center' }}>
                      <input type="radio" name={`answer-${qi}`} checked={q.answer === oi}
                        onChange={() => setQuestions(prev => prev.map((qx, i) => i === qi ? { ...qx, answer: oi } : qx))}
                        style={{ accentColor: 'var(--color-accent)', flexShrink: 0 }} />
                      <input className="edu-input" placeholder={`Variant ${oi + 1}`} value={opt}
                        onChange={e => updateOpt(qi, oi, e.target.value)} style={{ fontSize: 13 }} />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <button type="submit" className="edu-btn edu-btn-accent" disabled={creating}
              style={{ justifyContent: 'center', opacity: creating ? 0.7 : 1 }}>
              {creating ? 'Yaratilmoqda...' : 'Test yaratish'}
            </button>
          </form>
        </div>

        {/* Grade students + scores */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="edu-card">
            <h2 style={{ fontFamily: 'Syne', fontSize: 18, color: 'var(--color-text)', marginBottom: 20 }}>
              ✏️ Baholash
            </h2>
            <form onSubmit={handleGrade} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Test</label>
                <select className="edu-input" value={selTest} onChange={e => setSelTest(e.target.value)}>
                  <option value="">Tanlang...</option>
                  {tests.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>O'quvchi</label>
                <select className="edu-input" value={selStudent} onChange={e => setSelStudent(e.target.value)}>
                  <option value="">Tanlang...</option>
                  {students.map(s => <option key={s.uid} value={s.uid}>{s.fullName || s.username}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Ball (0–100)</label>
                <input className="edu-input" type="number" min={0} max={100} placeholder="85" value={gradeVal}
                  onChange={e => setGradeVal(e.target.value)} />
              </div>
              <button type="submit" className="edu-btn edu-btn-accent" disabled={grading}
                style={{ justifyContent: 'center', opacity: grading ? 0.7 : 1 }}>
                {grading ? 'Saqlanmoqda...' : 'Ballni saqlash'}
              </button>
            </form>
          </div>

          {/* File upload */}
          <div className="edu-card">
            <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', marginBottom: 14 }}>
              📁 Fayl yuklash
            </h2>
            <FileUpload accept=".pdf,.docx,.jpg,.png,image/*" label="Materiallarni yuklang (.pdf .docx rasm)" onChange={() => {}} />
          </div>

          {/* Scores table */}
          <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>📊 Natijalar</h2>
            </div>
            {allScores.length === 0 ? (
              <p style={{ padding: 20, color: 'var(--color-text-muted)', textAlign: 'center', fontSize: 14 }}>
                Natijalar yo'q
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                      {["O'quvchi", 'Test', 'Ball', 'Baho'].map(h => (
                        <th key={h} style={{ padding: '8px 14px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allScores.slice(0, 20).map(sc => {
                      const stu  = allUsers.find(u => u.uid === sc.userId)
                      const test = tests.find(t => t.id === sc.testId)
                      const ltr  = getLetter(sc.score)
                      const lc   = ltr === 'A' ? 'var(--color-accent)' : ltr === 'B' ? '#3b82f6' : ltr === 'C' ? 'var(--color-amber)' : 'var(--color-danger)'
                      return (
                        <tr key={sc.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '8px 14px', color: 'var(--color-text)', fontWeight: 600 }}>
                            {stu?.fullName || stu?.username || '—'}
                          </td>
                          <td style={{ padding: '8px 14px', color: 'var(--color-text-muted)' }}>
                            {test?.title?.slice(0, 16) || '—'}
                          </td>
                          <td style={{ padding: '8px 14px', color: 'var(--color-accent)', fontWeight: 700 }}>
                            {sc.score}%
                          </td>
                          <td style={{ padding: '8px 14px' }}>
                            <span style={{ background: lc + '22', color: lc, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>{ltr}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard

import React, { useState, useEffect, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Loader2 } from 'lucide-react'
import TestModal from '../components/TestModal'

const statusMeta = {
  submitted: { label: 'Topshirildi',  color: 'var(--color-accent)' },
  pending:   { label: 'Kutilmoqda',   color: 'var(--color-amber)' },
  late:      { label: 'Kechikkan',    color: 'var(--color-danger)' },
  done:      { label: 'Bajarildi',    color: 'var(--color-accent)' },
  in_progress: { label: 'Jarayonda',  color: 'var(--color-amber)' },
}

const School = () => {
  const { 
    subjects, circles, assignments, allTests, myScores,
    fetchSubjects, fetchCircles, fetchAssignments, fetchTests, submitLessonTest 
  } = useApp()
  const [tab, setTab] = useState('assignments')
  const [activeTest, setActiveTest] = useState(null)

  useEffect(() => {
    fetchSubjects()
    fetchCircles()
    fetchAssignments()
    fetchTests()
  }, []) // eslint-disable-line

  // Maktab testlarini filtrlash
  const schoolTests = useMemo(() => {
    return allTests.filter(t => t.type === 'School' || t.type === 'school')
  }, [allTests])

  const loading = !subjects.length && !circles.length && !assignments.length

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, flexDirection: 'column', gap: 12 }}>
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
        <p style={{ color: 'var(--color-text-muted)' }}>Yuklanmoqda...</p>
      </div>
    )
  }

  // Fanlarni assignments bilan birlashtirish
  const subjectsWithAssignments = subjects.map(s => ({
    ...s,
    assignments: assignments.filter(a => (a.subject?.id || a.subject) === s.id),
  }))

  const handleTestSubmit = async (testId, answers) => {
    await submitLessonTest(testId, answers)
  }

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          📚 Maktab Moduli
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Fanlar, vazifalar va nazorat testlari
        </p>
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface)', borderRadius: 12, padding: 4, width: 'fit-content', border: '1px solid var(--color-border)' }}>
        {[['assignments', 'Vazifalar'], ['tests', 'Nazorat'], ['circles', "To'garaklar"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '8px 20px', borderRadius: 8, fontFamily: 'DM Sans, sans-serif',
            fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer',
            background: tab === key ? 'var(--color-accent)' : 'transparent',
            color: tab === key ? '#fff' : 'var(--color-text-muted)',
            transition: 'all 0.2s ease',
          }}>{label}</button>
        ))}
      </div>

      {/* Assignments tab */}
      {tab === 'assignments' && (
        subjectsWithAssignments.length === 0 ? (
          <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--color-text-muted)' }}>Hozircha fanlar yo'q</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjectsWithAssignments.map(subject => (
              <div key={subject.id} className="edu-card"
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <span style={{ fontSize: 32 }}>{subject.icon || '📘'}</span>
                  <div>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>
                      {subject.name}
                    </h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 12, margin: 0 }}>
                      {subject.assignments.length} ta vazifa
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ background: 'var(--color-border)', borderRadius: 999, height: 6, marginBottom: 14 }}>
                  <div style={{ height: '100%', borderRadius: 999, background: 'var(--color-accent)', width: `${subject.progress || 0}%`, transition: 'width 0.5s ease' }} />
                </div>

                {/* Assignments */}
                {subject.assignments.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    {subject.assignments.slice(0, 5).map(a => {
                      const meta = statusMeta[a.status] || statusMeta.pending
                      return (
                        <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                          <span style={{ color: 'var(--color-text)', fontSize: 13 }}>{a.title}</span>
                          <span style={{ background: meta.color + '22', color: meta.color, fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 999, whiteSpace: 'nowrap', marginLeft: 8 }}>
                            {meta.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
                <button className="edu-btn edu-btn-outline" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                  Kirish
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tests tab */}
      {tab === 'tests' && (
        <div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 20 }}>
            Bugun va avvalgi nazorat testlari
          </p>
          {schoolTests.length === 0 ? (
            <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--color-text-muted)' }}>Hozircha nazorat testlari mavjud emas</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {schoolTests.map(t => {
                const score = myScores.find(s => String(s.testId) === String(t.id))
                return (
                  <div key={t.id} className="edu-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <span style={{ fontSize: 28 }}>{'📝'}</span>
                      <span style={{ 
                        background: score ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)', 
                        color: score ? 'var(--color-accent)' : 'var(--color-amber)', 
                        fontSize: 11, padding: '2px 8px', borderRadius: 999, fontWeight: 600 
                      }}>
                        {score ? `Natija: ${score.score}%` : 'Aktiv'}
                      </span>
                    </div>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, color: 'var(--color-text)', marginBottom: 4 }}>
                      {t.title}
                    </h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginBottom: 14 }}>
                      {t.subject} • {t.questions?.length || 0} ta savol
                    </p>
                    <button 
                      className={`edu-btn ${score ? 'edu-btn-outline' : 'edu-btn-accent'}`} 
                      style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}
                      onClick={() => setActiveTest(t)}
                    >
                      {score ? 'Qayta ko\'rish' : 'Boshlash'}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Circles tab */}
      {tab === 'circles' && (
        circles.length === 0 ? (
          <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--color-text-muted)' }}>Hozircha to'garaklar yo'q</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {circles.map(c => (
              <div key={c.id} className="edu-card"
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
              >
                <div style={{ fontSize: 36, marginBottom: 12 }}>{c.icon || '🎯'}</div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', marginBottom: 6 }}>
                  {c.name}
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 4 }}>
                  👥 {c.members || 0} ta a'zo
                </p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 16 }}>
                  🕐 {c.schedule || 'Jadval tez orada'}
                </p>
                <button className="edu-btn edu-btn-accent" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                  Qo'shilish
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {activeTest && (
        <TestModal 
          test={activeTest} 
          onClose={() => setActiveTest(null)} 
          onSubmit={handleTestSubmit}
        />
      )}
    </div>
  )
}

export default School

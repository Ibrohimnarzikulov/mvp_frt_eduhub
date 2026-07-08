import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Loader2 } from 'lucide-react'
import TestModal from '../components/TestModal'

const Programming = () => {
  const { courses, allTests, myScores, fetchCourses, fetchTests, submitLessonTest } = useApp()
  const navigate = useNavigate()
  const [activeTest, setActiveTest] = useState(null)

  useEffect(() => {
    fetchCourses()
    fetchTests()
  }, []) // eslint-disable-line

  // Faqat IT kurslarni ko'rsatamiz
  const itCourses = courses.filter(c => !c.type || c.type === 'IT' || c.type === 'it')
  
  // IT testlarini filtrlash
  const itTests = useMemo(() => {
    return allTests.filter(t => t.type === 'IT' || t.type === 'it')
  }, [allTests])

  if (courses.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, flexDirection: 'column', gap: 12 }}>
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
        <p style={{ color: 'var(--color-text-muted)' }}>Kurslar yuklanmoqda...</p>
      </div>
    )
  }

  const goToVideos = (courseId, idx) => {
    navigate(`/videos?idx=${idx}`)
  }

  const handleTestSubmit = async (testId, answers) => {
    await submitLessonTest(testId, answers)
  }

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          💻 Dasturlash
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          IT yo'nalishlari bo'yicha professional kurslar
        </p>
      </div>

      {/* IT Tracks */}
      <div>
        <h2 className="text-xl md:text-3xl font-bold font-syne text-text mb-4">
          IT Yo'nalishlari
        </h2>
        {itCourses.length === 0 ? (
          <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--color-text-muted)' }}>Hozircha IT kurslar yo'q</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {itCourses.map((t, idx) => {
              const lessonsCount = t.lessons?.length || 0
              return (
                <div key={t.id || idx} className="edu-card"
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <span style={{ fontSize: 40 }}>{t.icon || '💻'}</span>
                    {t.level && (
                      <span style={{
                        background: (t.levelColor || 'var(--color-amber)') + '22',
                        color: t.levelColor || 'var(--color-amber)',
                        fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999,
                      }}>
                        {t.level}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', marginBottom: 8 }}>
                    {t.title}
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 14, flex: 1 }}>
                    {t.description || t.desc || "Kurs tavsifi mavjud emas"}
                  </p>
                  {t.techs?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                      {t.techs.map(tech => (
                        <span key={tech} style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-accent)', fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 999 }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{lessonsCount} ta dars</span>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>0%</span>
                    </div>
                    <div style={{ background: 'var(--color-border)', borderRadius: 999, height: 5 }}>
                      <div style={{ height: '100%', borderRadius: 999, background: 'var(--color-accent)', width: '0%' }} />
                    </div>
                  </div>

                  <button className="edu-btn edu-btn-accent" onClick={() => goToVideos(t.id, idx)}
                    style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                    Boshlash
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* IT Tests */}
      <div style={{ marginTop: 40 }}>
        <h2 className="text-xl md:text-3xl font-bold font-syne text-text mb-4">
          📝 Bilimni sinash (IT Tests)
        </h2>
        {itTests.length === 0 ? (
          <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--color-text-muted)' }}>Hozircha IT testlar yo'q</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {itTests.map(t => {
              const score = myScores.find(s => String(s.testId) === String(t.id))
              return (
                <div key={t.id} className="edu-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>{'🧠'}</span>
                    <span style={{ 
                      background: score ? 'rgba(34,197,94,0.12)' : 'rgba(59,130,246,0.12)', 
                      color: score ? 'var(--color-accent)' : '#3b82f6', 
                      fontSize: 11, padding: '2px 10px', borderRadius: 999, fontWeight: 700 
                    }}>
                      {score ? `Bajarildi: ${score.score}%` : 'Yangi'}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, color: 'var(--color-text)', marginBottom: 4 }}>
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
                    {score ? 'Qayta ishlash' : 'Testni boshlash'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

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

export default Programming

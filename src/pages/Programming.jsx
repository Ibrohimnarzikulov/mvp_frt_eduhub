import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Loader2, Lock } from 'lucide-react'
import TestModal from '../components/TestModal'
import EmptyState from '../components/EmptyState'
import PaymentModal from '../components/PaymentModal'

const Programming = () => {
  const { courses, allTests, myScores, coursesLoaded, testsLoaded, fetchCourses, fetchTests, submitLessonTest } = useApp()
  const navigate = useNavigate()
  const [activeTest, setActiveTest] = useState(null)
  const [buyCourse, setBuyCourse] = useState(null)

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

  // Faqat API hali javob bermagan bo'lsa "yuklanmoqda" ko'rsatamiz.
  if (!coursesLoaded) {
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
          <EmptyState icon="💻" title="Hozircha IT kurslar yo'q" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {itCourses.map((t, idx) => {
              const lessonsCount = t.lessons?.length || 0
              const locked = t.requiresPurchase && !t.isPurchased
              return (
                <div key={t.id || idx} className="edu-card"
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
                  style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <span style={{ fontSize: 40 }}>{t.icon || '💻'}</span>
                    {locked ? (
                      <span style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        background: 'rgba(245,158,11,0.12)', color: 'var(--color-amber)',
                        fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999,
                      }}>
                        <Lock size={11} /> Qulflangan
                      </span>
                    ) : t.level && (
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

                  {locked ? (
                    <>
                      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--color-text)', marginBottom: 14 }}>
                        {t.price?.toLocaleString()} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--color-text-muted)' }}>so'm</span>
                      </p>
                      <button className="edu-btn edu-btn-accent"
                        onClick={() => setBuyCourse(t)}
                        style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                        <Lock size={14} /> Sotib olish
                      </button>
                    </>
                  ) : (
                    <>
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
                    </>
                  )}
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
          <EmptyState icon="📝" title="Hozircha IT testlar yo'q" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {itTests.map(t => {
              const score = myScores.find(s => String(s.testId) === String(t.id))
              return (
                <div key={t.id} className="edu-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>{t.locked ? '🔒' : '🧠'}</span>
                    {t.locked ? (
                      <span style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        background: 'rgba(245,158,11,0.12)', color: 'var(--color-amber)',
                        fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999,
                      }}>
                        <Lock size={11} /> Qulflangan
                      </span>
                    ) : (
                      <span style={{
                        background: score ? 'rgba(34,197,94,0.12)' : 'rgba(59,130,246,0.12)',
                        color: score ? 'var(--color-accent)' : '#3b82f6',
                        fontSize: 11, padding: '2px 10px', borderRadius: 999, fontWeight: 700
                      }}>
                        {score ? `Bajarildi: ${score.score}%` : 'Yangi'}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, color: 'var(--color-text)', marginBottom: 4 }}>
                    {t.title}
                  </h3>
                  {t.locked ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginBottom: 14 }}>
                      Siz hali <strong style={{ color: 'var(--color-text)' }}>{t.course_title}</strong> kursini sotib olmadingiz — kursni sotib olgach bu test ochiladi.
                    </p>
                  ) : (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginBottom: 14 }}>
                      {t.subject} • {t.questions?.length || 0} ta savol
                    </p>
                  )}
                  {t.locked ? (
                    <button className="edu-btn edu-btn-accent"
                      onClick={() => setBuyCourse({ id: t.course_id, title: t.course_title, price: t.course_price })}
                      style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
                      <Lock size={14} /> Kursni sotib olish
                    </button>
                  ) : (
                    <button
                      className={`edu-btn ${score ? 'edu-btn-outline' : 'edu-btn-accent'}`}
                      style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}
                      onClick={() => setActiveTest(t)}
                    >
                      {score ? 'Qayta ishlash' : 'Testni boshlash'}
                    </button>
                  )}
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

      {buyCourse && (
        <PaymentModal
          item={{ kind: 'course', courseId: buyCourse.id, name: buyCourse.title, price: buyCourse.price }}
          onClose={() => {
            setBuyCourse(null)
            fetchCourses()
          }}
        />
      )}
    </div>
  )
}

export default Programming

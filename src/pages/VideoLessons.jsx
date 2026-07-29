import React, { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { CheckCircle, Circle, Clock, ChevronRight, Play, Loader2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import EmptyState from '../components/EmptyState'
import PaymentModal from '../components/PaymentModal'

const VideoLessons = () => {
  const { user }           = useAuth()
  const { courses, coursesLoaded, fetchCourses, watchLesson, watchedLessons, dailyLimit } = useApp()
  const [searchParams]     = useSearchParams()

  const initCourse = Number(searchParams.get('idx') || 0)
  const [activeCourse,  setActiveCourse]  = useState(initCourse)
  const [activeLessonIdx, setActiveLessonIdx] = useState(0)
  const [actionLoading, setActionLoading] = useState(false)
  const [modalInfo, setModalInfo] = useState(null) // { type: 'limit'|'plan'|'test', message }
  const [buyCourse, setBuyCourse] = useState(null)

  useEffect(() => {
    if (user) fetchCourses()
  }, [user]) // eslint-disable-line

  // Backend dan kelgan kurslardan active kursni olish
  const course  = courses[activeCourse] || courses[0]
  const locked  = course?.requiresPurchase && !course?.isPurchased
  const lesson  = course?.lessons?.[activeLessonIdx]
  const watched = watchedLessons || []

  const completed = useMemo(() => {
    if (!course?.lessons) return 0
    return course.lessons.filter(l => watched.includes(l.id)).length
  }, [course, watched])
  const total = course?.lessons?.length || 0
  const pct   = total ? Math.round((completed / total) * 100) : 0

  useEffect(() => { setActiveLessonIdx(0) }, [activeCourse])

  if (!coursesLoaded) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, flexDirection: 'column', gap: 12 }}>
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
        <p style={{ color: 'var(--color-text-muted)' }}>Kurslar yuklanmoqda...</p>
      </div>
    )
  }

  if (!courses.length) {
    return (
      <div className="fade-in" style={{ maxWidth: 640, margin: '40px auto' }}>
        <EmptyState icon="🎬" title="Hozircha video darslar yo'q" />
      </div>
    )
  }

  const handleMarkWatched = async () => {
    if (!lesson) return
    if (watched.includes(lesson.id)) { toast('Allaqachon belgilangan ✅'); return }
    setActionLoading(true)
    const res = await watchLesson(lesson.id)
    setActionLoading(false)
    if (res.error === 'daily_limit') {
      setModalInfo({ type: 'limit', message: res.message || 'Kunlik limit tugadi' })
      return
    }
    if (res.error === 'plan_required') {
      setModalInfo({ type: 'plan', message: res.message || 'Bu kurs uchun tarif kerak' })
      return
    }
    if (res.error) {
      toast.error('Xatolik yuz berdi')
      return
    }
    // Muvaffaqiyat — darslar holatini yangilash
    fetchCourses()
    toast.success("Dars belgilandi! ✅")
  }

  const goNext = () => {
    if (!course?.lessons) return
    if (activeLessonIdx < course.lessons.length - 1) setActiveLessonIdx(i => i + 1)
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          🎬 Video Darslar
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Interaktiv video darslar orqali bilim oling
        </p>
        {dailyLimit?.limit > 0 && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 6 }}>
            📊 Bugun: <strong style={{ color: 'var(--color-accent)' }}>{dailyLimit.watched_count}/{dailyLimit.limit}</strong> dars ko'rildi
          </p>
        )}
      </div>

      {/* Course tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface)', borderRadius: 12, padding: 4, border: '1px solid var(--color-border)', width: 'fit-content', flexWrap: 'wrap' }}>
        {courses.map((c, i) => {
          const tabLocked = c.requiresPurchase && !c.isPurchased
          return (
            <button key={c.id || i} onClick={() => setActiveCourse(i)} style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              background: activeCourse === i ? 'var(--color-accent)' : 'transparent',
              color: activeCourse === i ? '#fff' : 'var(--color-text-muted)',
              transition: 'all 0.2s ease',
            }}>
              <span>{c.icon || '📘'}</span> {c.title}
              {tabLocked && <Lock size={12} />}
            </button>
          )
        })}
      </div>

      {locked ? (
        <div className="edu-card" style={{ textAlign: 'center', padding: 48 }}>
          <Lock size={36} style={{ color: 'var(--color-amber)', marginBottom: 12 }} />
          <p style={{ color: 'var(--color-text)', fontSize: 16, margin: '0 0 6px' }}>
            Siz hali <strong>{course.title}</strong> kursini sotib olmadingiz
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 20 }}>
            Kursni sotib oling, keyin video darslarni ko'ra olasiz.
          </p>
          <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: 'var(--color-text)', marginBottom: 20 }}>
            {course.price?.toLocaleString()} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--color-text-muted)' }}>so'm</span>
          </p>
          <button className="edu-btn edu-btn-accent" onClick={() => setBuyCourse(course)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Lock size={14} /> Kursni sotib olish
          </button>
        </div>
      ) : course && lesson ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
          {/* Video player */}
          <div>
            <div style={{ borderRadius: 16, overflow: 'hidden', background: '#000', marginBottom: 16, aspectRatio: '16/9' }}>
              {lesson.youtube_id || lesson.youtubeId ? (
                <iframe
                  key={lesson.id}
                  src={`https://www.youtube.com/embed/${lesson.youtube_id || lesson.youtubeId}?rel=0`}
                  title={lesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                  Video mavjud emas
                </div>
              )}
            </div>

            {/* Lesson info */}
            <div className="edu-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, color: 'var(--color-text)', margin: '0 0 6px' }}>
                    {lesson.title}
                  </h2>
                  {lesson.duration && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'var(--color-surface)', color: 'var(--color-text-muted)', fontSize: 12, padding: '3px 10px', borderRadius: 999 }}>
                      <Clock size={12} /> {lesson.duration}
                    </span>
                  )}
                </div>
                {watched.includes(lesson.id) && (
                  <span style={{ background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)', fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 999 }}>
                    ✅ Ko'rildi
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="edu-btn edu-btn-accent" onClick={handleMarkWatched} disabled={actionLoading} style={{ fontSize: 13, opacity: actionLoading ? 0.7 : 1 }}>
                  {actionLoading ? 'Saqlanmoqda...' : "✅ O'rganildi deb belgilash"}
                </button>
                {activeLessonIdx < course.lessons.length - 1 && (
                  <button className="edu-btn edu-btn-outline" onClick={goNext} style={{ fontSize: 13 }}>
                    Keyingi dars <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Playlist sidebar */}
          <div className="lg:sticky lg:top-20">
            <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 14 }}>
                <svg width={56} height={56} viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="23" fill="none" stroke="var(--color-border)" strokeWidth="4" />
                  <circle cx="28" cy="28" r="23" fill="none" stroke="var(--color-accent)" strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 23}`}
                    strokeDashoffset={`${2 * Math.PI * 23 * (1 - pct / 100)}`}
                    strokeLinecap="round"
                    style={{ transformOrigin: 'center', transform: 'rotate(-90deg)', transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                  <text x="28" y="33" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-accent)">{pct}%</text>
                </svg>
                <div>
                  <p style={{ margin: 0, fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--color-text)' }}>
                    {course.title}
                  </p>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {completed}/{total} dars ko'rildi
                  </p>
                </div>
              </div>

              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {course.lessons.map((l, idx) => {
                  const isWatched = watched.includes(l.id)
                  const isActive  = idx === activeLessonIdx
                  const isLocked  = l.progress?.locked
                  return (
                    <button key={l.id || idx} onClick={() => !isLocked && setActiveLessonIdx(idx)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                        padding: '12px 20px', border: 'none', cursor: isLocked ? 'not-allowed' : 'pointer', textAlign: 'left',
                        borderLeft: isActive ? '3px solid var(--color-accent)' : '3px solid transparent',
                        background: isActive ? 'rgba(34,197,94,0.08)' : 'transparent',
                        borderBottom: '1px solid var(--color-border)',
                        transition: 'all 0.15s ease',
                        opacity: isLocked ? 0.5 : 1,
                      }}
                    >
                      <span style={{ color: isWatched ? 'var(--color-accent)' : 'var(--color-text-muted)', flexShrink: 0 }}>
                        {isLocked ? <Lock size={18} /> : isWatched ? <CheckCircle size={18} /> : isActive ? <Play size={18} color="var(--color-accent)" /> : <Circle size={18} />}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--color-accent)' : 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {idx + 1}. {l.title}
                        </p>
                        {l.duration && <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-muted)' }}>{l.duration}</p>}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="edu-card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--color-text-muted)' }}>Bu kursda hozircha darslar yo'q</p>
        </div>
      )}

      {/* Limit/Plan modal */}
      {modalInfo && (
        <div className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalInfo(null)}>
          <div className="edu-card fade-in" style={{ maxWidth: 400, width: '100%' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', margin: '0 0 12px' }}>
              {modalInfo.type === 'limit' ? '⏰ Kunlik limit tugadi' : '🔒 Pro tarif kerak'}
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 20 }}>
              {modalInfo.message}
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {modalInfo.type === 'plan' && (
                <button className="edu-btn edu-btn-accent" onClick={() => { setModalInfo(null); window.location.href = '/payment' }}>
                  Tarifni ko'rish
                </button>
              )}
              <button className="edu-btn edu-btn-outline" onClick={() => setModalInfo(null)}>Yopish</button>
            </div>
          </div>
        </div>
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

export default VideoLessons

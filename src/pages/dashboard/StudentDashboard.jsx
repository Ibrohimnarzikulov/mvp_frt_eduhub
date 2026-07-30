import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, Play, Trophy, User } from 'lucide-react'

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  return parts.length >= 2
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const QUOTES = [
  "Har bir dars — kelajakka bir qadam. 🚀",
  "Bilim — eng qimmatli boylik. 📚",
  "Bugun o'rganmasang, erta qolasan. ⏰",
  "Muvaffaqiyat — mehnatning mevasidir. 🌟",
  "Har bir savol — yangi bilimning eshigi. 💡",
]

const letterColor = (l) => {
  if (l === 'A') return 'var(--color-accent)'
  if (l === 'B') return '#3b82f6'
  if (l === 'C') return 'var(--color-amber)'
  return 'var(--color-danger)'
}

const StudentDashboard = () => {
  const { user } = useAuth()
  const { allTests, myScores, watchedLessons, getStudentScores, getLetter } = useApp()
  const navigate = useNavigate()

  const quote    = QUOTES[Math.floor(Math.random() * QUOTES.length)]
  const scores   = getStudentScores(user?.uid)
  const watched  = watchedLessons || []
  const avgScore = scores.length ? Math.round(scores.reduce((s, x) => s + (x.score || 0), 0) / scores.length) : 0

  const today = new Date().toISOString().split('T')[0]
  const availableTests = allTests
    .filter(t => !t.date || t.date <= today)
    .slice(0, 3)

  const todayUz = new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="space-y-8 fade-in">
      {/* Welcome banner */}
      <div className="edu-card" style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-surface) 100%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, background: 'rgba(34,197,94,0.05)', borderRadius: '50%' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, flexShrink: 0,
            background: 'linear-gradient(135deg, var(--color-accent), #15803d)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: 'Syne',
          }}>
            {getInitials(user?.fullName)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
              <h1 className="text-xl md:text-3xl font-extrabold font-syne text-text m-0">
                Salom, {user?.fullName?.split(' ')[0] || user?.username}! 👋
              </h1>
              {[user?.track, user?.grade].filter(Boolean).map(b => (
                <span key={b} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: '3px 12px', fontSize: 11, whiteSpace: 'nowrap', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
                  {b}
                </span>
              ))}
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, margin: '0 0 8px' }}>{todayUz}</p>
            <p style={{ color: 'var(--color-accent)', fontSize: 13, fontStyle: 'italic', margin: 0 }}>"{quote}"</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: '📊', label: "O'rtacha ball", value: scores.length ? `${avgScore}%` : '0%', color: 'var(--color-accent)' },
          { icon: '📝', label: 'Bajarilgan testlar', value: scores.length, color: '#3b82f6' },
          { icon: '🎬', label: "Ko'rilgan darslar",  value: watched.length, color: 'var(--color-amber)' },
          { icon: '🔥', label: 'Streak', value: 0, color: 'var(--color-danger)' },
        ].map(s => (
          <div key={s.label} className="edu-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div className="text-2xl md:text-4xl font-extrabold font-syne" style={{ color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Quick actions */}
        <div className="edu-card">
          <h2 className="text-lg md:text-xl font-syne text-text mb-4">
            ⚡ Tezkor harakatlar
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: <ClipboardList size={18} />, label: 'Test topshirish', onClick: () => window.scrollTo({ top: 600, behavior: 'smooth' }) },
              { icon: <Play size={18} />,          label: 'Dars ko\'rish',   onClick: () => navigate('/videos') },
              { icon: <Trophy size={18} />,        label: 'Reyting',         onClick: () => navigate('/leaderboard') },
              { icon: <User size={18} />,          label: 'Profilim',        onClick: () => navigate('/profile') },
            ].map(a => (
              <button key={a.label} onClick={a.onClick} className="edu-btn edu-btn-outline"
                style={{ flexDirection: 'column', gap: 6, padding: '14px 8px', fontSize: 12, height: 72 }}>
                {a.icon} {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Continue learning */}
        <div className="edu-card">
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', marginBottom: 14 }}>
            📖 O'qishni davom etting
          </h2>
          {watched.length > 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
              Siz {watched.length} ta dars ko'rdingiz. Davom ettirish uchun "Video darslar" ga o'ting.
            </p>
          ) : (
            <div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 12, margin: '0 0 6px' }}>Birinchi dars</p>
              <p style={{ color: 'var(--color-text)', fontSize: 14, fontWeight: 600, margin: '0 0 14px' }}>O'rganishni boshlang</p>
              <button className="edu-btn edu-btn-accent" onClick={() => navigate('/videos')} style={{ fontSize: 13 }}>
                <Play size={14} /> Boshlash
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Available tests */}
      <div className="edu-card">
        <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', marginBottom: 14 }}>
          📝 Mavjud testlar
        </h2>
        {availableTests.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Hozircha test yo'q</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {availableTests.map(t => {
              const done = scores.find(s => String(s.testId) === String(t.id))
              return (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-border)', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <p style={{ margin: 0, color: 'var(--color-text)', fontSize: 14, fontWeight: 600 }}>{t.title}</p>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 12 }}>{t.subject || 'Test'} {t.date ? `• ${t.date}` : ''}</p>
                  </div>
                  {done ? (
                    <span style={{ background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)', fontSize: 12, fontWeight: 700, padding: '3px 12px', borderRadius: 999 }}>
                      {done.score}% ✅
                    </span>
                  ) : (
                    <button className="edu-btn edu-btn-accent" onClick={() => navigate(`/test/${t.id}`)} style={{ fontSize: 12, padding: '6px 16px' }}>
                      Boshlash
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent scores */}
      {scores.length > 0 && (
        <div className="edu-card">
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', marginBottom: 14 }}>
            📈 So'nggi natijalar
          </h2>
          {scores.slice(0, 5).map(s => {
            const testInfo = allTests.find(t => String(t.id) === String(s.testId))
            const ltr = getLetter(s.score)
            return (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
                <span style={{ color: 'var(--color-text)', fontSize: 14 }}>
                  {testInfo?.title || `Test #${s.testId}`}
                </span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ color: 'var(--color-accent)', fontWeight: 800, fontFamily: 'Syne', fontSize: 16 }}>{s.score}%</span>
                  <span style={{ background: letterColor(ltr) + '22', color: letterColor(ltr), fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>
                    {ltr}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default StudentDashboard

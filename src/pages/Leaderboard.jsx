import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  return parts.length >= 2
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const medalColors = { 0: '#FFD700', 1: '#C0C0C0', 2: '#CD7F32' }
const medalLabels = { 0: '🥇', 1: '🥈', 2: '🥉' }

const Leaderboard = () => {
  const { user }          = useAuth()
  const { allUsers, allScores, leaderboard, fetchLeaderboard } = useApp()
  // Filterlash uchun
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (user) fetchLeaderboard(filter)
  }, [user, filter]) // eslint-disable-line

  // Reyting API dan yoki lokal hisoblanadi
  const scored = (leaderboard.length ? leaderboard : allUsers.filter(u => u.role === 'student').map(u => {
    const scores = allScores.filter(s => s.userId === u.uid)
    const avg = scores.length ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length) : 0
    return { ...u, avg, testCount: scores.length }
  }))
    .map(u => ({
      uid: u.uid || String(u.id),
      username: u.username,
      fullName: u.fullName || u.full_name,
      role: u.role,
      avg: Number(u.avg_score ?? u.avg ?? 0),
      testCount: Number(u.test_count ?? u.testCount ?? 0),
    }))
    .sort((a, b) => b.avg - a.avg || b.testCount - a.testCount)

  // Split scored vs zero
  const withScores = scored.filter(u => u.testCount > 0)
  const withZero   = scored.filter(u => u.testCount === 0)
  const full       = [...withScores, ...withZero]

  const top3 = withScores.slice(0, 3)

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          🏆 Reyting
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Eng yaxshi o'quvchilar reytingi
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface)', borderRadius: 12, padding: 4, border: '1px solid var(--color-border)', width: 'fit-content' }}>
        {[['all', 'Hammasi'], ['IT', 'IT'], ['School', 'Maktab']].map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)} style={{
            padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            border: 'none', cursor: 'pointer',
            background: filter === key ? 'var(--color-accent)' : 'transparent',
            color: filter === key ? '#fff' : 'var(--color-text-muted)',
            transition: 'all 0.2s ease',
          }}>{label}</button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {top3.length >= 1 && (
        <div className="flex flex-row justify-center items-end gap-3 md:gap-8 py-6 overflow-x-auto">
          {[1, 0, 2].map(pos => {
            const u = top3[pos]
            if (!u) return null
            const heights = { 0: 120, 1: 90, 2: 70 }
            const h = heights[pos]
            return (
              <div key={u.uid} className="text-center min-w-[90px] md:w-32 flex-shrink-0">
                <div style={{ fontSize: 28, marginBottom: 6 }}>{medalLabels[pos]}</div>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%', margin: '0 auto 8px',
                  background: medalColors[pos] + '33',
                  border: `3px solid ${medalColors[pos]}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 800, color: medalColors[pos], fontFamily: 'Syne',
                }}>
                  {getInitials(u.fullName)}
                </div>
                <p style={{ margin: '0 0 2px', fontFamily: 'Syne', fontSize: 13, fontWeight: 700, color: 'var(--color-text)' }}>
                  {u.fullName?.split(' ')[0] || u.username}
                </p>
                <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--color-accent)', fontWeight: 700 }}>{u.avg}%</p>
                <div style={{
                  height: h, background: `linear-gradient(to top, ${medalColors[pos]}44, ${medalColors[pos]}11)`,
                  borderRadius: '8px 8px 0 0', border: `1px solid ${medalColors[pos]}33`,
                  display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8,
                }}>
                  <span style={{ color: medalColors[pos], fontSize: 20, fontWeight: 800, fontFamily: 'Syne' }}>
                    {pos + 1}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full ranking table */}
      <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans, sans-serif', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                {['#', 'O\'quvchi', "O'rtacha ball", "Testlar soni", 'Daraja'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {full.length === 0 && (
                <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  Hozircha reyting bo'sh — test topshirilgach, natijalar shu yerda ko'rinadi.
                </td></tr>
              )}
              {full.map((u, i) => {
                const isMe = u.uid === user?.uid
                const medal = medalLabels[i]
                return (
                  <tr key={u.uid} style={{
                    borderBottom: '1px solid var(--color-border)',
                    background: isMe ? 'rgba(34,197,94,0.06)' : 'transparent',
                    transition: 'background 0.15s ease',
                  }}
                    onMouseEnter={e => !isMe && (e.currentTarget.style.background = 'var(--color-surface)')}
                    onMouseLeave={e => !isMe && (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 13 }}>
                      {medal || (i + 1)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: isMe ? 'var(--color-accent)' : 'var(--color-primary)',
                          border: `2px solid ${isMe ? 'var(--color-accent)' : 'var(--color-border)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, color: isMe ? '#fff' : 'var(--color-accent)',
                        }}>
                          {getInitials(u.fullName)}
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: isMe ? 700 : 500, color: 'var(--color-text)', fontSize: 13 }}>
                            {u.fullName || u.username} {isMe && '(Siz)'}
                          </p>
                          <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-muted)' }}>@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: u.avg > 0 ? 'var(--color-accent)' : 'var(--color-text-muted)', fontWeight: 700 }}>
                      {u.testCount > 0 ? `${u.avg}%` : '—'}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{u.testCount}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {u.avg >= 86 ? <span style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--color-accent)', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>A'lo</span>
                        : u.avg >= 71 ? <span style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--color-amber)', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>Yaxshi</span>
                        : u.avg > 0   ? <span style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--color-danger)', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>O'rtacha</span>
                        : <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>—</span>
                      }
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Leaderboard

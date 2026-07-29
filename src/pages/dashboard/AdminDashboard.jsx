import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Trash2, Lock, Unlock, Shield, ExternalLink, CalendarX } from 'lucide-react'
import Avatar from '../../components/Avatar'
import toast from 'react-hot-toast'

// Django admin panel manzili — API bazasidan olinadi (".../api" → ".../admin/").
const DJANGO_ADMIN_URL =
  (import.meta.env.VITE_API_URL || 'http://158.220.112.6:2343/api')
    .replace(/\/api\/?$/, '') + '/admin/'
 
const roleMeta = {
  admin:   { label: 'Admin',     color: '#3b82f6' },
  teacher: { label: "O'qituvchi", color: '#8b5cf6' },
  student: { label: "O'quvchi",  color: 'var(--color-accent)' },
}
 
const getLetter = (s) => {
  if (s >= 86) return 'A'
  if (s >= 71) return 'B'
  if (s >= 56) return 'C'
  if (s >= 41) return 'D'
  return 'F'
}
 
const AdminDashboard = () => {
  const { user }                                           = useAuth()
  const { allUsers = [], allTests: tests = [], allScores = [], blockUser, unblockUser, cancelSubscription, deleteTest, appLoading } = useApp()
  const [confirmDel, setConfirmDel]                        = useState(null)
 
  // ✅ appLoading tekshiruvi data ishlatilishidan OLDIN bo'lishi kerak
  if (appLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-accent)', borderRadius: '50%', margin: '0 auto 12px', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{ color: 'var(--color-text-muted)' }}>Yuklanmoqda...</p>
      </div>
    </div>
  )
 
  // ✅ Endi allUsers va allScores aniq array, xavfsiz
  const students   = allUsers.filter(u => u.role === 'student')
  const blocked    = allUsers.filter(u => u.blocked).length
  const avgAll     = allScores.length
    ? Math.round(allScores.reduce((s, x) => s + (x.score || 0), 0) / allScores.length)
    : 0
 
  // Chart data: avg score per student
  const chartData = students.slice(0, 10).map(u => {
    const uScores = allScores.filter(s => s.userId === u.uid)
    const avg = uScores.length
      ? Math.round(uScores.reduce((a, s) => a + (s.score || 0), 0) / uScores.length)
      : 0
    return { name: u.fullName?.split(' ')[0] || u.username, score: avg }
  })
 
  const handleBlock = async (uid, isBlocked) => {
    try {
      if (isBlocked) { await unblockUser(uid); toast.success("Blok olib tashlandi") }
      else           { await blockUser(uid);   toast.success("Foydalanuvchi bloklandi") }
    } catch { toast.error('Xatolik') }
  }

  const handleCancelSubscription = async (uid) => {
    const res = await cancelSubscription(uid)
    if (res.error) toast.error(res.error)
    else toast.success('Obuna bekor qilindi')
  }
 
  const handleDeleteTest = async (id) => {
    try { await deleteTest(id); toast.success("Test o'chirildi"); setConfirmDel(null) }
    catch { toast.error('Xatolik') }
  }
 
  return (
    <div className="space-y-8 fade-in">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
            📊 Statistika paneli
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Platforma statistikasi va boshqaruv</p>
        </div>

        {/* Django admin — kurs, dars, fan va boshqa kontentni to'liq boshqarish uchun */}
        <a
          href={DJANGO_ADMIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="edu-btn edu-btn-outline"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, whiteSpace: 'nowrap' }}
        >
          <Shield size={16} />
          Django admin
          <ExternalLink size={13} style={{ opacity: 0.6 }} />
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: '👥', label: "Jami foydalanuvchilar", value: allUsers.length, color: 'var(--color-accent)' },
          { icon: '📝', label: 'Aktiv testlar',          value: tests.length,    color: '#3b82f6' },
          { icon: '📊', label: "O'rtacha ball",          value: avgAll ? `${avgAll}%` : '—', color: 'var(--color-amber)' },
          { icon: '🚫', label: 'Bloklangan',             value: blocked,          color: 'var(--color-danger)' },
        ].map(s => (
          <div key={s.label} className="edu-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div className="text-2xl md:text-4xl font-extrabold font-syne" style={{ color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
 
      {/* Chart */}
      {chartData.length > 0 && (
        <div className="edu-card">
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', marginBottom: 16 }}>
            📈 O'quvchilar reytingi
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text)' }}
                formatter={(v) => [`${v}%`, "Ball"]}
              />
              <Bar dataKey="score" fill="var(--color-accent)" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
 
      {/* User table */}
      <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>
            👥 Foydalanuvchilar
          </h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                {['Username', 'Ism', 'Rol', 'Holat', 'Tarif', 'Amal'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 12, fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allUsers.length === 0 && (
                <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  Foydalanuvchilar yo'q
                </td></tr>
              )}
              {allUsers.map(u => {
                const rm = roleMeta[u.role] || roleMeta.student
                const isMe = u.uid === user?.uid
                return (
                  <tr key={u.uid} style={{ borderBottom: '1px solid var(--color-border)', opacity: u.blocked ? 0.6 : 1 }}>
                    <td style={{ padding: '10px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar src={u.avatarUrl} name={u.fullName || u.username} size={30} />
                        <span style={{ color: 'var(--color-text-muted)' }}>@{u.username}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 16px', color: 'var(--color-text)', fontWeight: 600 }}>{u.fullName || '—'}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ background: rm.color + '22', color: rm.color, fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>
                        {rm.label}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{
                        background: u.blocked ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
                        color: u.blocked ? 'var(--color-danger)' : 'var(--color-accent)',
                        fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999,
                      }}>
                        {u.blocked ? '🚫 Bloklangan' : '✅ Aktiv'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      {u.plan && u.plan !== 'free' ? (
                        <span style={{ background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, textTransform: 'capitalize' }}>
                          {u.plan}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>Free</span>
                      )}
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!isMe && (
                          <button onClick={() => handleBlock(u.uid, u.blocked)}
                            style={{ background: 'none', border: `1px solid ${u.blocked ? 'var(--color-accent)' : 'var(--color-danger)'}`, borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: u.blocked ? 'var(--color-accent)' : 'var(--color-danger)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            {u.blocked ? <><Unlock size={12} /> Blokdan chiqarish</> : <><Lock size={12} /> Bloklash</>}
                          </button>
                        )}
                        {u.plan && u.plan !== 'free' && (
                          <button onClick={() => handleCancelSubscription(u.uid)}
                            title="Obunani bekor qilish"
                            style={{ background: 'none', border: '1px solid var(--color-amber)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: 'var(--color-amber)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <CalendarX size={12} /> Obunani bekor qilish
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
 
      {/* Test management */}
      <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>📝 Testlar</h2>
        </div>
        {tests.length === 0 ? (
          <p style={{ padding: 20, color: 'var(--color-text-muted)', textAlign: 'center' }}>Testlar yo'q</p>
        ) : (
          tests.map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <p style={{ margin: 0, color: 'var(--color-text)', fontSize: 14, fontWeight: 600 }}>{t.title}</p>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 12 }}>{t.subject} • {t.date}</p>
              </div>
              {confirmDel === t.id ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleDeleteTest(t.id)} style={{ background: 'var(--color-danger)', color: '#fff', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Ha, o'chir</button>
                  <button onClick={() => setConfirmDel(null)} style={{ background: 'var(--color-surface)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Yo'q</button>
                </div>
              ) : (
                <button onClick={() => setConfirmDel(t.id)} style={{ background: 'none', border: '1px solid var(--color-danger)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                  <Trash2 size={13} /> O'chirish
                </button>
              )}
            </div>
          ))
        )}
      </div>
 
      {/* Grades matrix */}
      {students.length > 0 && tests.length > 0 && (
        <div className="edu-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
            <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>📊 Baholar jadvali</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 12 }}>O'quvchi</th>
                  {tests.map(t => (
                    <th key={t.id} style={{ padding: '10px 12px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 11, maxWidth: 100 }}>
                      {t.title.slice(0, 12)}...
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 10).map(u => (
                  <tr key={u.uid} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '10px 16px', color: 'var(--color-text)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {u.fullName || u.username}
                    </td>
                    {tests.map(t => {
                      const sc = allScores.find(s => s.userId === u.uid && s.testId === t.id)
                      const ltr = sc ? getLetter(sc.score) : null
                      const lc = ltr === 'A' ? 'var(--color-accent)' : ltr === 'B' ? '#3b82f6' : ltr ? 'var(--color-amber)' : null
                      return (
                        <td key={t.id} style={{ padding: '10px 12px', textAlign: 'center' }}>
                          {sc ? (
                            <span style={{ color: lc, fontWeight: 700 }}>{sc.score}%</span>
                          ) : (
                            <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>—</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
 
export default AdminDashboard
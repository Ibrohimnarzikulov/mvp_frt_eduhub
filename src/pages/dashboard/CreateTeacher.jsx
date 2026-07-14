import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { UserPlus, Loader2, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const roleMeta = {
  teacher: { label: "O'qituvchi", color: '#8b5cf6', icon: '👨‍🏫' },
  admin:   { label: 'Admin',      color: '#3b82f6', icon: '🛡️' },
  student: { label: "O'quvchi",   color: 'var(--color-accent)', icon: '🎓' },
}

const CreateTeacher = () => {
  const { createUser, allUsers = [] } = useApp()
  const [form, setForm] = useState({ full_name: '', username: '', password: '', role: 'teacher' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const teachers = allUsers.filter(u => u.role === 'teacher')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name.trim() || !form.username.trim() || form.password.length < 4) {
      toast.error("Barcha maydonlarni to'ldiring (parol ≥ 4 belgi)")
      return
    }
    setLoading(true)
    const res = await createUser({
      full_name: form.full_name.trim(),
      username: form.username.trim().toLowerCase(),
      password: form.password,
      role: form.role,
    })
    setLoading(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success(`${roleMeta[form.role].label} yaratildi: @${res.data?.username || form.username}`)
      setForm({ full_name: '', username: '', password: '', role: 'teacher' })
    }
  }

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl md:text-5xl font-extrabold font-syne text-text mb-1">
          ➕ O'qituvchi qo'shish
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Yangi o'qituvchi yoki admin akkaunt yarating
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="edu-card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6 }}>
                Ism va Familiya *
              </label>
              <input className="edu-input" placeholder="Masalan: Ali Valiyev"
                value={form.full_name} onChange={set('full_name')} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6 }}>
                Foydalanuvchi nomi (username) *
              </label>
              <input className="edu-input" placeholder="ali_ustoz" autoCapitalize="none"
                value={form.username} onChange={set('username')} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6 }}>
                Parol *
              </label>
              <div style={{ position: 'relative' }}>
                <input className="edu-input" type={showPw ? 'text' : 'password'} placeholder="••••••"
                  value={form.password} onChange={set('password')} style={{ width: '100%', paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 8 }}>
                Rol
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['teacher', 'admin'].map(r => (
                  <button key={r} type="button" onClick={() => setForm(f => ({ ...f, role: r }))}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10,
                      cursor: 'pointer', fontSize: 13, fontWeight: 600,
                      border: `2px solid ${form.role === r ? roleMeta[r].color : 'var(--color-border)'}`,
                      background: form.role === r ? roleMeta[r].color + '18' : 'transparent',
                      color: form.role === r ? roleMeta[r].color : 'var(--color-text-muted)',
                    }}>
                    <span>{roleMeta[r].icon}</span> {roleMeta[r].label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="edu-btn edu-btn-accent" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', gap: 8 }}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
              {loading ? 'Yaratilmoqda...' : 'Yaratish'}
            </button>
          </form>
        </div>

        {/* Existing teachers */}
        <div className="edu-card" style={{ padding: 0, overflow: 'hidden', height: 'fit-content' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} style={{ color: 'var(--color-accent)' }} />
            <h2 style={{ fontFamily: 'Syne', fontSize: 16, color: 'var(--color-text)', margin: 0 }}>
              Mavjud o'qituvchilar ({teachers.length})
            </h2>
          </div>
          {teachers.length === 0 ? (
            <p style={{ padding: 24, color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
              Hozircha o'qituvchi yo'q. Birinchisini yarating!
            </p>
          ) : (
            teachers.map(t => (
              <div key={t.uid} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#8b5cf622', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                  👨‍🏫
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{t.fullName || t.username}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-muted)' }}>@{t.username}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default CreateTeacher

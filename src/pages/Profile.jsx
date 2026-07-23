import React, { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { Eye, EyeOff, Camera, Loader2 } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  return parts.length >= 2
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const roleLabel = (role) => {
  if (role === 'admin')   return 'Admin'
  if (role === 'teacher') return "O'qituvchi"
  return "O'quvchi"
}

const tracks = ['Front-end', 'Back-end', 'Mobile', "Maktab o'quvchisi"]
const grades  = Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`)

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const isStudent = user?.role === 'student'
  const { getStudentScores, watchedLessons } = useApp()
  const [form, setForm]     = useState({
    fullName: user?.fullName || '',
    bio:      user?.bio      || '',
    track:    user?.track    || '',
    grade:    user?.grade    || '',
  })
  const [saving, setSaving] = useState(false)

  // Avatar (rasm) yuklash
  const fileInputRef = useRef(null)
  const [avatarUploading, setAvatarUploading] = useState(false)

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Faqat rasm fayli yuklang')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Rasm hajmi 5 MB dan oshmasligi kerak")
      return
    }
    setAvatarUploading(true)
    const result = await updateProfile({ avatar: file })
    setAvatarUploading(false)
    if (result.success) {
      toast.success('Rasm yangilandi ✅')
    } else {
      toast.error(result.error || "Rasmni yuklab bo'lmadi")
    }
    e.target.value = '' // bir xil faylni qayta tanlash mumkin bo'lsin
  }

  // Password change state
  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [passLoading, setPassLoading] = useState(false)

  const scores       = getStudentScores(user?.uid)
  const watchedCount = watchedLessons?.length || 0

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.fullName.trim()) { toast.error('Ism familiyani kiriting'); return }
    setSaving(true)
    try {
      await updateProfile(form)
      toast.success('Profil yangilandi ✅')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (!currentPass || !newPass || !confirmPass) {
      toast.error("Barcha maydonlarni to'ldiring")
      return
    }
    if (newPass !== confirmPass) {
      toast.error("Yangi parollar mos kelmadi")
      return
    }
    if (newPass.length < 4) {
      toast.error("Parol kamida 4 ta belgi bo'lishi kerak")
      return
    }
    setPassLoading(true)
    const result = await changePassword(currentPass, newPass)
    setPassLoading(false)
    if (result.success) {
      setCurrentPass('')
      setNewPass('')
      setConfirmPass('')
      toast.success("Parol muvaffaqiyatli o'zgartirildi")
    } else {
      toast.error(result.error || "Parolni o'zgartirib bo'lmadi")
    }
  }

  return (
    <div className="space-y-8 fade-in">
      {/* Hero banner */}
      <div className="edu-card" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Role badge top-right */}
        <div className="absolute top-4 right-4 md:top-5 md:right-5 bg-accent/10 border border-accent text-accent text-[10px] md:text-xs font-bold px-3 py-1 rounded-full z-10">
          {roleLabel(user?.role)}
        </div>

        {/* Avatar + info stack/side by side */}
        <div className="flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-10">
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center text-4xl md:text-5xl font-extrabold text-white font-syne shadow-xl shadow-accent/30">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user?.fullName || user?.username}
                  className="w-full h-full object-cover" />
              ) : (
                getInitials(user?.fullName)
              )}
            </div>
            {/* Rasm yuklash tugmasi */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              title="Rasmni o'zgartirish"
              className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-accent border-2 flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform disabled:opacity-60"
              style={{ borderColor: 'var(--color-surface)' }}
            >
              {avatarUploading
                ? <Loader2 size={16} className="animate-spin" />
                : <Camera size={16} />}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-5xl font-extrabold font-syne text-text mb-2">
              {user?.fullName || user?.username}
            </h1>
            <p className="text-sm md:text-base text-text-muted mb-2.5">
              {user?.bio || 'Bio hali qo\'shilmagan'}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {user?.track && (
                <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: '3px 12px', fontSize: 11, whiteSpace: 'nowrap', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
                  {user.track}
                </span>
              )}
              {user?.grade && (
                <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: '3px 12px', fontSize: 11, whiteSpace: 'nowrap', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
                  {user.grade}
                </span>
              )}
              <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: '3px 12px', fontSize: 11, whiteSpace: 'nowrap', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
                @{user?.username}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        {/* Left: Edit forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Edit profile */}
          <div className="edu-card">
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', marginBottom: 20 }}>
              ✏️ Profilni tahrirlash
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>
                  Ism va Familiya
                </label>
                <input className="edu-input" value={form.fullName}
                  onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} required />
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Bio</label>
                <textarea className="edu-input" rows={3} value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  style={{ resize: 'vertical' }} placeholder="O'zingiz haqida..." />
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Yo'nalish</label>
                <select className="edu-input" value={form.track}
                  onChange={e => setForm(p => ({ ...p, track: e.target.value, grade: '' }))}>
                  <option value="">Tanlang...</option>
                  {tracks.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              {form.track === "Maktab o'quvchisi" && (
                <div>
                  <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Sinf</label>
                  <select className="edu-input" value={form.grade}
                    onChange={e => setForm(p => ({ ...p, grade: e.target.value }))}>
                    <option value="">Tanlang...</option>
                    {grades.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              )}
              <button type="submit" className="edu-btn edu-btn-accent" disabled={saving}
                style={{ alignSelf: 'flex-start', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </form>
          </div>

          {/* Change password */}
          <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, color: 'var(--color-text)', marginBottom: 6 }}>
              🔑 Parolni o'zgartirish
            </h2>
            <div>
              <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Joriy parol</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showCurrent ? 'text' : 'password'}
                  className="edu-input"
                  placeholder="Joriy parol"
                  value={currentPass}
                  onChange={e => setCurrentPass(e.target.value)}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowCurrent(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Yangi parol</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNew ? 'text' : 'password'}
                  className="edu-input"
                  placeholder="Yangi parol (min 4 belgi)"
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowNew(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPass.length > 0 && (
                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 3, borderRadius: 99,
                      background: newPass.length >= i * 2
                        ? (newPass.length >= 8 ? 'var(--color-green)' : 'var(--color-amber)')
                        : 'var(--color-border)',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>Yangi parolni tasdiqlang</label>
              <input
                type="password"
                className="edu-input"
                placeholder="Yangi parolni takrorlang"
                value={confirmPass}
                onChange={e => setConfirmPass(e.target.value)}
                style={{ outline: confirmPass && newPass && confirmPass !== newPass ? '2px solid var(--color-red, #ef4444)' : undefined }}
              />
              {confirmPass && newPass && confirmPass !== newPass && (
                <p style={{ fontSize: 12, color: 'var(--color-red, #ef4444)', marginTop: 4 }}>Parollar mos kelmadi</p>
              )}
            </div>
            <button className="edu-btn edu-btn-accent" onClick={handlePasswordChange}
              disabled={passLoading}
              style={{ alignSelf: 'flex-start', opacity: passLoading ? 0.7 : 1 }}>
              {passLoading ? "O'zgartirilmoqda..." : "Parolni o'zgartirish"}
            </button>
          </div>
        </div>

        {/* Right: Stats sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isStudent && (
            <div className="edu-card">
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, color: 'var(--color-text)', marginBottom: 16 }}>
                📊 Statistika
              </h3>
              {[
                { label: 'Olingan sertifikatlar', value: 0, icon: '🏅' },
                { label: 'Tugallangan testlar',   value: scores.length, icon: '📝' },
                { label: "Ko'rilgan darslar",     value: watchedCount, icon: '🎬' },
              ].map(s => (
                <div key={s.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 0', borderBottom: '1px solid var(--color-border)',
                }}>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                    {s.icon} {s.label}
                  </span>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: 'var(--color-accent)' }}>
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {isStudent && (
            <div className="edu-card" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-surface))' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 12, margin: '0 0 4px' }}>Tarif rejasi</p>
              <p style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: 'var(--color-accent)', margin: 0, textTransform: 'capitalize' }}>
                {user?.plan || 'free'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile

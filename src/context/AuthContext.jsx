import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

// Backend xatoni turli shaklda qaytaradi: {error: "..."} yoki {error: ["..."]}
const errMsg = (err, fallback) => {
  const e = err?.data?.error ?? err?.data?.detail
  if (Array.isArray(e)) return e[0] || fallback
  return e || fallback
}

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      api.getProfile()
        .then(profile => setUser(normalizeUser(profile)))
        .catch(() => {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const normalizeUser = (u) => ({
    id:        u.id,
    uid:       String(u.id),
    username:  u.username,
    fullName:  u.full_name || u.username,
    bio:       u.bio || '',
    role:      u.role,
    plan:      u.plan || 'free',
    planExpiresAt: u.plan_expires_at || null,
    track:     u.track || '',
    grade:     u.grade || '',
    avatarUrl: u.avatar_url || null,
    isBlocked: u.is_blocked || false,
  })

  const login = async (username, password) => {
    try {
      const res = await api.login({ username: username.toLowerCase(), password })
      localStorage.setItem('access_token',  res.access)
      localStorage.setItem('refresh_token', res.refresh)
      const userData = normalizeUser(res.user)
      setUser(userData)
      return { success: true, user: userData }
    } catch (err) {
      const msg = errMsg(err, "Login yoki parol noto'g'ri")
      if (msg === 'BLOCKED') return { error: 'BLOCKED' }
      return { error: msg }
    }
  }

  const register = async ({ username, pass, fullName, bio, track, grade }) => {
    try {
      const res = await api.register({
        username:  username.toLowerCase(),
        password:  pass,
        full_name: fullName,
        bio, track, grade,
      })
      localStorage.setItem('access_token',  res.access)
      localStorage.setItem('refresh_token', res.refresh)
      const userData = normalizeUser(res.user)
      setUser(userData)
      return { success: true, user: userData }
    } catch (err) {
      return { error: errMsg(err, 'Xatolik yuz berdi') }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  const updateProfile = async (changes) => {
    try {
      let payload
      // Rasm bo'lsa — multipart/form-data yuboramiz.
      if (changes.avatar instanceof File) {
        payload = new FormData()
        if (changes.fullName !== undefined) payload.append('full_name', changes.fullName)
        if (changes.bio      !== undefined) payload.append('bio', changes.bio)
        if (changes.track    !== undefined) payload.append('track', changes.track)
        if (changes.grade    !== undefined) payload.append('grade', changes.grade)
        payload.append('avatar', changes.avatar)
      } else {
        payload = {}
        if (changes.fullName !== undefined) payload.full_name = changes.fullName
        if (changes.bio      !== undefined) payload.bio       = changes.bio
        if (changes.track    !== undefined) payload.track     = changes.track
        if (changes.grade    !== undefined) payload.grade     = changes.grade
      }

      const updated = await api.updateProfile(payload)
      const userData = normalizeUser(updated)
      setUser(userData)
      return { success: true }
    } catch (err) {
      return { error: errMsg(err, "Yangilab bo'lmadi") }
    }
  }

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.changePassword({ current_password: currentPassword, new_password: newPassword })
      return { success: true }
    } catch (err) {
      return { error: errMsg(err, 'Xatolik') }
    }
  }

  return (
    <AuthContext.Provider value={{
      user, userProfile: user, loading,
      login, logout, register, updateProfile, changePassword,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
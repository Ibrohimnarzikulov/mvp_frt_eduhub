import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Sun, Moon, ArrowLeft, User, Lock, Sparkles, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isTelegram, getTelegramUser } from '../telegram'
import { loginSchema, defaultLoginValues } from '../schemas/authSchema'

const inputIconStyle = {
  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
  color: 'var(--color-text-muted)', pointerEvents: 'none',
}

const inputPadding = { paddingLeft: 36 }

const Login = () => {
  const { login } = useAuth()
  const { mode, toggle } = useTheme()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: defaultLoginValues,
    mode: 'onTouched',
  })

  // Telegram orqali avtomatik kirish
  useEffect(() => {
    if (!isTelegram()) return
    const tgUser = getTelegramUser()
    if (!tgUser?.id) return
    // Telegram orqali kirish — username/photo_url ni ko'rsatamiz, lekin parolsiz login
    // backend tayyor bo'lganda shu yerga telegram auth endpointi qo'shiladi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const redirectByRole = (role) => {
    if (role === 'admin') return navigate('/admin/dashboard')
    if (role === 'teacher') return navigate('/teacher/dashboard')
    return navigate('/student/dashboard')
  }

  const onSubmit = async (data) => {
    const result = await login(data.username, data.password)
    if (result.success) {
      toast.success(`Xush kelibsiz, ${result.user.fullName}! 👋`)
      redirectByRole(result.user.role)
      return
    }
    if (result.error === 'BLOCKED') {
      toast.error("Hisobingiz bloklangan. Admin bilan bog'laning.")
      return
    }
    setError('root', { message: result.error || "Login yoki parol noto'g'ri" })
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at 15% 20%, rgba(34,197,94,0.15), transparent 40%),' +
          'radial-gradient(circle at 85% 80%, rgba(34,197,94,0.10), transparent 40%),' +
          'var(--color-bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16, position: 'relative',
      }}
    >
      <motion.button
        whileHover={{ x: -3 }}
        onClick={() => navigate('/')}
        style={{
          position: 'absolute', top: 24, left: 24,
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'var(--color-surface)', border: '1px solid var(--color-border)',
          color: 'var(--color-text)', padding: '8px 16px',
          borderRadius: 10, fontSize: 14, fontWeight: 600,
          cursor: 'pointer', zIndex: 10,
        }}
      >
        <ArrowLeft size={16} /> Ortga
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.92, rotate: 20 }}
        onClick={toggle}
        style={{
          position: 'fixed', top: 20, right: 20,
          background: 'var(--color-surface)', border: '1px solid var(--color-border)',
          borderRadius: 10, padding: '8px 10px', cursor: 'pointer',
        }}
      >
        {mode === 'dark' ? <Sun size={17} color="var(--color-amber)" /> : <Moon size={17} color="var(--color-text)" />}
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 460 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          style={{ textAlign: 'center', marginBottom: 24 }}
        >
          <div
            style={{
              width: 72, height: 72, borderRadius: 22,
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px', fontSize: 36,
              boxShadow: '0 12px 32px rgba(34,197,94,0.35)',
            }}
          >
            🎓
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, color: 'var(--color-accent)', margin: '0 0 4px', fontWeight: 800 }}>
            EduHub
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: 0 }}>
            O'quv platformasiga xush kelibsiz
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="edu-card"
          style={{ padding: 28 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ textAlign: 'center', marginBottom: 4 }}>
              <p style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-text)', fontFamily: 'Syne, sans-serif', margin: '0 0 2px' }}>
                Qaytib keldingiz! <Sparkles size={16} style={{ verticalAlign: 'middle', color: 'var(--color-accent)' }} />
              </p>
              <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
                Davom etish uchun kiring
              </p>
            </div>

            <Field label="Foydalanuvchi nomi" error={errors.username?.message}>
              <div style={{ position: 'relative' }}>
                <span style={inputIconStyle}><User size={15} /></span>
                <input
                  className="edu-input"
                  placeholder="username"
                  autoComplete="username"
                  autoFocus
                  aria-invalid={!!errors.username}
                  style={{
                    ...inputPadding,
                    borderColor: errors.username ? 'var(--color-danger)' : undefined,
                  }}
                  {...register('username')}
                />
              </div>
            </Field>

            <Field label="Parol" error={errors.password?.message}>
              <div style={{ position: 'relative' }}>
                <span style={inputIconStyle}><Lock size={15} /></span>
                <input
                  className="edu-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••"
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  style={{
                    ...inputPadding,
                    paddingRight: 44,
                    borderColor: errors.password ? 'var(--color-danger)' : undefined,
                  }}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? "Parolni yashirish" : "Parolni ko'rsatish"}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--color-text-muted)', display: 'flex',
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>

            <AnimatePresence>
              {errors.root && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  style={{
                    background: 'rgba(239,68,68,0.12)',
                    border: '1px solid rgba(239,68,68,0.35)',
                    color: 'var(--color-danger)',
                    padding: '10px 12px', borderRadius: 10,
                    fontSize: 13, fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}
                >
                  <ShieldCheck size={16} /> {errors.root.message}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={isSubmitting}
              className="edu-btn edu-btn-accent"
              style={{ justifyContent: 'center', opacity: isSubmitting ? 0.7 : 1, height: 46, fontSize: 15, marginTop: 4 }}
            >
              {isSubmitting ? <Spinner label="Kirish..." /> : 'Kirish'}
            </motion.button>

            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
              Hisobingiz yo'qmi?{' '}
              <button
                type="button"
                onClick={() => navigate('/register')}
                style={{
                  background: 'none', border: 'none',
                  color: 'var(--color-accent)', fontWeight: 700,
                  cursor: 'pointer', fontSize: 13, padding: 0,
                }}
              >
                Ro'yxatdan o'ting
              </button>
            </p>
          </form>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* --- Kichik yordamchi komponentlar (fayl doirasida) --- */
const Field = ({ label, error, children }) => (
  <div>
    <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 6, fontWeight: 600 }}>
      {label}
    </label>
    {children}
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          style={{ fontSize: 12, color: 'var(--color-danger)', margin: '5px 0 0', fontWeight: 500 }}
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
)

const Spinner = ({ label }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <span
      style={{
        width: 16, height: 16,
        border: '2px solid rgba(255,255,255,0.4)',
        borderTopColor: '#fff',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
        display: 'inline-block',
      }}
    />
    {label}
  </span>
)

export default Login
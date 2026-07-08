import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Sun, Moon, ArrowLeft, ShieldCheck, Sparkles, User, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { registerSchema, defaultRegisterValues } from '../schemas/authSchema'

const tracks = ['Front-end', 'Back-end', 'Mobile', "Maktab o'quvchisi"]
const grades = Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`)

const inputIconStyle = {
  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
  color: 'var(--color-text-muted)', pointerEvents: 'none',
}

const computeStrength = (p = '') => {
  let s = 0
  if (p.length >= 4) s++
  if (p.length >= 7) s++
  if (/[A-Z]/.test(p) || /[0-9]/.test(p)) s++
  if (p.length >= 10) s++
  return s
}
const STRENGTH_COLORS = ['', '#ef4444', '#f97316', '#eab308', '#22c55e']
const STRENGTH_LABELS = ['', 'Juda zaif', 'Zaif', "O'rtacha", 'Kuchli']

const Field = ({ label, error, children }) => (
  <div>
    <label style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'block', marginBottom: 5, fontWeight: 600 }}>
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

const Register = () => {
  const { register: registerUser } = useAuth()
  const { mode, toggle } = useTheme()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: defaultRegisterValues,
    mode: 'onTouched',
  })

  const passwordValue = watch('password')
  const trackValue = watch('track')
  const strength = useMemo(() => computeStrength(passwordValue), [passwordValue])

  const redirectByRole = (role) => {
    if (role === 'admin') return navigate('/admin/dashboard')
    if (role === 'teacher') return navigate('/teacher/dashboard')
    return navigate('/student/dashboard')
  }

  const onSubmit = async (data) => {
    const result = await registerUser({
      username: data.username,
      pass: data.password,
      fullName: data.fullName,
      bio: data.bio || '',
      track: data.track,
      grade: data.grade,
    })

    if (result.success) {
      toast.success(`Xush kelibsiz, ${result.user.fullName}! 🎉`)
      redirectByRole(result.user.role)
      return
    }
    setError('root', { message: result.error || 'Xatolik yuz berdi' })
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
        onClick={() => navigate('/login')}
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
          style={{ textAlign: 'center', marginBottom: 20 }}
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
          style={{ padding: 24 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ textAlign: 'center', marginBottom: 4 }}>
              <p style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-text)', fontFamily: 'Syne, sans-serif', margin: '0 0 2px' }}>
                Hisob yarating <Sparkles size={16} style={{ verticalAlign: 'middle', color: 'var(--color-accent)' }} />
              </p>
              <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>O'qishni hoziroq boshlang</p>
            </div>

            <Section title="Asosiy ma'lumotlar">
              <Field label="Foydalanuvchi nomi *" error={errors.username?.message}>
                <div style={{ position: 'relative' }}>
                  <span style={{ ...inputIconStyle, fontSize: 13 }}>@</span>
                  <input
                    className="edu-input"
                    placeholder="username123"
                    autoComplete="username"
                    aria-invalid={!!errors.username}
                    style={{
                      paddingLeft: 28,
                      borderColor: errors.username ? 'var(--color-danger)' : undefined,
                    }}
                    {...register('username')}
                  />
                </div>
              </Field>

              <Field label="Ism va Familiya *" error={errors.fullName?.message}>
                <div style={{ position: 'relative' }}>
                  <span style={inputIconStyle}><User size={15} /></span>
                  <input
                    className="edu-input"
                    placeholder="Ism Familiya"
                    autoComplete="name"
                    aria-invalid={!!errors.fullName}
                    style={{
                      paddingLeft: 36,
                      borderColor: errors.fullName ? 'var(--color-danger)' : undefined,
                    }}
                    {...register('fullName')}
                  />
                </div>
              </Field>

              <Field label="Bio (ixtiyoriy)" error={errors.bio?.message}>
                <input
                  className="edu-input"
                  placeholder="O'zingiz haqingizda qisqacha"
                  style={{ borderColor: errors.bio ? 'var(--color-danger)' : undefined }}
                  {...register('bio')}
                />
              </Field>
            </Section>

            <Section title="Yo'nalish">
              <Field label="Yo'nalish" error={errors.track?.message}>
                <select
                  className="edu-input"
                  aria-invalid={!!errors.track}
                  style={{ borderColor: errors.track ? 'var(--color-danger)' : undefined }}
                  {...register('track')}
                >
                  <option value="">Tanlang...</option>
                  {tracks.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <AnimatePresence>
                {trackValue === "Maktab o'quvchisi" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Field label="Sinf" error={errors.grade?.message}>
                      <select
                        className="edu-input"
                        aria-invalid={!!errors.grade}
                        style={{ borderColor: errors.grade ? 'var(--color-danger)' : undefined }}
                        {...register('grade')}
                      >
                        <option value="">Tanlang...</option>
                        {grades.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </Field>
                  </motion.div>
                )}
              </AnimatePresence>
            </Section>

            <Section title="Xavfsizlik">
              <Field label="Parol *" error={errors.password?.message}>
                <div style={{ position: 'relative' }}>
                  <span style={inputIconStyle}><Lock size={15} /></span>
                  <input
                    className="edu-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••"
                    autoComplete="new-password"
                    aria-invalid={!!errors.password}
                    style={{
                      paddingLeft: 36, paddingRight: 44,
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

                {passwordValue?.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                      {[1, 2, 3, 4].map((i) => (
                        <motion.div
                          key={i}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          style={{
                            flex: 1, height: 3, borderRadius: 99,
                            background: strength >= i ? STRENGTH_COLORS[strength] : 'var(--color-border)',
                            transformOrigin: 'left',
                            transition: 'background 0.3s',
                          }}
                        />
                      ))}
                    </div>
                    <p style={{ fontSize: 11, color: STRENGTH_COLORS[strength], margin: 0, fontWeight: 600 }}>
                      {STRENGTH_LABELS[strength]}
                    </p>
                  </div>
                )}
              </Field>

              <Field label="Parolni tasdiqlang *" error={errors.confirmPassword?.message}>
                <input
                  className="edu-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Parolni takrorlang"
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  style={{
                    borderColor: errors.confirmPassword ? 'var(--color-danger)' : undefined,
                    outline: errors.confirmPassword ? 'none' : undefined,
                  }}
                  {...register('confirmPassword')}
                />
              </Field>
            </Section>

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
              {isSubmitting ? <Spinner label="Ro'yxatdan o'tilmoqda..." /> : "Ro'yxatdan o'tish"}
            </motion.button>

            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
              Allaqachon hisobingiz bormi?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                style={{
                  background: 'none', border: 'none',
                  color: 'var(--color-accent)', fontWeight: 700,
                  cursor: 'pointer', fontSize: 13, padding: 0,
                }}
              >
                Kiring
              </button>
            </p>
          </form>
        </motion.div>
      </motion.div>
    </div>
  )
}

const Section = ({ title, children }) => (
  <div
    style={{
      background: 'var(--color-surface)',
      borderRadius: 12, padding: '14px 14px 10px',
      display: 'flex', flexDirection: 'column', gap: 12,
    }}
  >
    <p style={{
      fontSize: 11, fontWeight: 700,
      color: 'var(--color-text-muted)',
      textTransform: 'uppercase', letterSpacing: 1, margin: 0,
    }}>
      {title}
    </p>
    {children}
  </div>
)

export default Register

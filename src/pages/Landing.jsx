import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Sun, Moon, BookOpen, Code2, ArrowRight, GraduationCap } from 'lucide-react'
import toast from 'react-hot-toast'

const Landing = () => {
  const { user } = useAuth()
  const { mode, toggle } = useTheme()
  const navigate = useNavigate()

  // Role ga qarab dashboard yo'naltirish
  const getDashboard = () => {
    if (!user) return '/login'
    if (user.role === 'admin')   return '/admin/dashboard'
    if (user.role === 'teacher') return '/teacher/dashboard'
    return '/student/dashboard'
  }

  // Role ga qarab "Maktab" yo'naltirish
  const getMaktab = () => {
    if (!user) return '/login'
    return '/school'
  }

  // Role ga qarab "Dasturlash" yo'naltirish
  const getDasturlash = () => {
    if (!user) return '/login'
    return '/programming'
  }

  const stats = [
    { value: "1200+", label: "O'quvchi" },
    { value: "48",    label: 'Kurs' },
    { value: "12",    label: "To'garak" },
    { value: "98%",   label: 'Mamnunlik' },
  ]

  const features = [
    {
      icon: '📚',
      title: "Maktab Ta'limi",
      desc: 'Matematika, Fizika, Kimyo, Biologiya, Tarix, Ingliz tili — barcha fanlar bir joyda.',
      tags: ['Matematika', 'Fizika', 'Kimyo', 'Biologiya'],
      link: getMaktab(),
    },
    {
      icon: '💻',
      title: 'Dasturlash',
      desc: "Frontend, Backend va Mobile dasturlash yo'nalishlari bo'yicha professional kurslar.",
      tags: ['React', 'Node.js', 'React Native', 'PostgreSQL'],
      link: getDasturlash(),
    },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <nav className="sticky top-0 z-[100] bg-[#0d1f0f]/85 backdrop-blur-xl border-b border-border px-4 md:px-8 h-[68px] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl md:text-2xl">🎓</span>
          <span className="font-syne font-extrabold text-lg md:text-xl text-accent">
            EduHub
          </span>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <nav className="hidden md:flex items-center gap-6">
            <span
              className="text-sm hover:text-accent cursor-pointer transition-colors"
              style={{ color: '#ffffff' }}
              onClick={() => navigate(getMaktab())}
            >Maktab</span>
            <span
              className="text-sm hover:text-accent cursor-pointer transition-colors"
              style={{ color: '#ffffff' }}
              onClick={() => navigate(getDasturlash())}
            >Dasturlash</span>
          </nav>
          <button onClick={toggle} style={{ padding: '8px 10px', background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s ease' }}>
            {mode === 'dark' ? <Sun size={16} color="var(--color-amber)" /> : <Moon size={16} color="var(--color-icon)" />}
          </button>
          <button
            onClick={() => navigate(getDashboard())}
            className="edu-btn edu-btn-accent px-4 py-2 md:px-6 text-sm"
          >
            {user ? 'Dashboard' : 'Kirish'}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '80px 32px 60px', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)',
          borderRadius: 999, padding: '6px 18px', marginBottom: 28,
        }}>
          <span style={{ width: 8, height: 8, background: 'var(--color-accent)', borderRadius: '50%', display: 'inline-block' }} />
          <span style={{ color: 'var(--color-accent)', fontSize: 13, fontWeight: 500 }}>
            O'zbekistonning eng yaxshi ta'lim platformasi
          </span>
        </div>

        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(36px, 6vw, 68px)', fontWeight: 800, color: 'var(--color-text)', lineHeight: 1.1, marginBottom: 20 }}>
          Bilimni kelajak bilan{' '}
          <span style={{ color: 'var(--color-accent)' }}>bog'la</span>
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 18, maxWidth: 560, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Maktab fanlaridan tortib professional dasturlashgacha — barcha bilimlar bir platformada. O'z kelajagingizni bugun boshlang.
        </p>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(getDashboard())}
            className="edu-btn edu-btn-accent"
            style={{ fontSize: 15, padding: '12px 28px' }}
          >
            Boshlash <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate(getMaktab())}
            className="edu-btn edu-btn-outline"
            style={{ fontSize: 15, padding: '12px 28px' }}
          >
            <BookOpen size={16} /> Kurslar
          </button>
        </div>
      </section>

      <section className="bg-surface border-y border-border py-8 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <p className="font-syne text-3xl md:text-4xl font-extrabold text-accent m-0">
                {s.value}
              </p>
              <p className="text-text-muted text-xs md:text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '64px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontFamily: 'Syne, sans-serif', fontSize: 32, color: 'var(--color-text)', marginBottom: 40 }}>
          Nima o'rganasiz?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {features.map(f => (
            <div
              key={f.title}
              className="edu-card"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(f.link)}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, color: 'var(--color-text)', marginBottom: 10 }}>
                {f.title}
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                {f.desc}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {f.tags.map(tag => (
                  <span key={tag} style={{
                    background: 'rgba(34,197,94,0.12)',
                    color: 'var(--color-accent)',
                    fontSize: 12, fontWeight: 600,
                    padding: '3px 10px', borderRadius: 999,
                  }}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--color-border)',
        padding: '24px 32px',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
        fontSize: 13,
      }}>
        <span style={{ color: 'var(--color-accent)', fontWeight: 700, fontFamily: 'Syne' }}>🎓 EduHub</span>
        {' '}— © {new Date().getFullYear()} Barcha huquqlar himoyalangan.
      </footer>
    </div>
  )
}

export default Landing
import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Sun, Moon, LogOut, User } from 'lucide-react'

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

const Navbar = ({ pageTitle }) => {
  const { user, logout } = useAuth()
  const { mode, toggle } = useTheme()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header style={{
      height: 64,
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
        {pageTitle || 'EduHub'}
      </h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={toggle}
          style={{
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 10,
            padding: '8px 10px',
            cursor: 'pointer',
            color: 'var(--color-text)',
            display: 'flex',
            alignItems: 'center',
            transition: 'all 0.2s ease',
          }}
          title={mode === 'dark' ? "Yorug' rejim" : 'Qora rejim'}
        >
          {mode === 'dark' ? <Sun size={17} color="var(--color-amber)" /> : <Moon size={17} color="var(--color-icon)" />}
        </button>

        <button
          onClick={() => navigate('/profile')}
          title="Profil"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 10,
            padding: '6px 12px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-accent)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)' }}
        >
          <div style={{
            width: 28, height: 28,
            background: 'var(--color-accent)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: '#fff', fontFamily: 'DM Sans, sans-serif',
            flexShrink: 0,
          }}>
            {getInitials(user?.fullName)}
          </div>
          <div style={{ textAlign: 'left' }} className="hidden md:block">
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.2 }}>
              {user?.fullName || user?.username || '—'}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1 }}>
              {roleLabel(user?.role)}
            </p>
          </div>
        </button>

        <button
          onClick={handleLogout}
          title="Chiqish"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: 10,
            padding: '8px 14px',
            cursor: 'pointer',
            color: 'var(--color-danger)',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'DM Sans, sans-serif',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)' }}
        >
          <LogOut size={15} />
          <span className="hidden md:inline">Chiqish</span>
        </button>
      </div>
    </header>
  )
}

export default Navbar
import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, MessageSquare, Trophy, Video, CreditCard,
  Users, ClipboardList, BarChart2, BookOpen, CheckSquare,
  Star, Calendar, ChevronLeft, ChevronRight, LogOut, GraduationCap,
  PenLine, Award, PanelLeftClose, UserPlus, Shield, ExternalLink,
} from 'lucide-react'

// Django admin panel manzili — API bazasidan olinadi (".../api" → ".../admin/"),
// shunda server yoki port o'zgarsa havola ham o'zi to'g'rilanadi.
const DJANGO_ADMIN_URL =
  (import.meta.env.VITE_API_URL || 'http://158.220.112.6:2343/api')
    .replace(/\/api\/?$/, '') + '/admin/'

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

const navByRole = {
  admin: [
    { to: '/dashboard',       icon: <LayoutDashboard size={18} />, label: 'Dashboard',         highlight: '#ff9500' },
    { to: '/chat',            icon: <MessageSquare size={18} />,   label: 'Chat' },
    { to: '/leaderboard',     icon: <Trophy size={18} />,          label: 'Reyting' },
    { to: '/admin/dashboard', icon: <BarChart2 size={18} />,        label: 'Statistika paneli' },
    { to: '/admin/create-teacher', icon: <UserPlus size={18} />,   label: "O'qituvchi qo'shish" },
    { to: '/admin/payments',  icon: <CreditCard size={18} />,      label: "To'lovlar" },
    { href: DJANGO_ADMIN_URL, icon: <Shield size={18} />,          label: 'Django admin', external: true },
  ],
  teacher: [
    { to: '/dashboard',         icon: <LayoutDashboard size={18} />, label: 'Dashboard',    highlight: '#ff9500' },
    { to: '/chat',              icon: <MessageSquare size={18} />,   label: 'Chat' },
    { to: '/leaderboard',       icon: <Trophy size={18} />,          label: 'Reyting' },
    { to: '/videos',            icon: <Video size={18} />,           label: 'Video darslar' },
    { to: '/payment',           icon: <CreditCard size={18} />,      label: "To'lov" },
    { to: '/school',            icon: <BookOpen size={18} />,        label: 'Darslar',      highlight: '#ff9500' },
    { to: '/programming',       icon: <GraduationCap size={18} />,   label: 'Dasturlash',   highlight: '#ff9500' },
    { to: '/teacher/dashboard', icon: <PenLine size={18} />,         label: 'Baholash' },
  ],
  student: [
    { to: '/dashboard',         icon: <LayoutDashboard size={18} />, label: 'Dashboard',    highlight: '#ff9500' },
    { to: '/chat',              icon: <MessageSquare size={18} />,   label: 'Chat' },
    { to: '/leaderboard',       icon: <Trophy size={18} />,          label: 'Reyting' },
    { to: '/videos',            icon: <Video size={18} />,           label: 'Video darslar' },
    { to: '/payment',           icon: <CreditCard size={18} />,      label: "To'lov" },
    { to: '/school',            icon: <BookOpen size={18} />,        label: 'Darslar',      highlight: '#ff9500' },
    { to: '/programming',       icon: <GraduationCap size={18} />,   label: 'Dasturlash',   highlight: '#ff9500' },
    { to: '/student/dashboard', icon: <ClipboardList size={18} />,   label: 'Testlar' },
  ],
}

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate          = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const w = collapsed ? 64 : 224
  const navItems = navByRole[user?.role] || navByRole.student

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside style={{
      width: w,
      minHeight: '100vh',
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s ease',
      flexShrink: 0,
      position: 'relative', 
      zIndex: 50,
    }}>
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: collapsed ? '0' : '0 12px',
        borderBottom: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 8,
            borderRadius: 8,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,197,94,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          <PanelLeftClose size={18} style={{ transform: collapsed ? 'rotate(180deg)' : 'none' }} />
        </button>

        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
            <span style={{ fontSize: 20 }}>🎓</span>
            <span style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 800,
              fontSize: 18,
              color: 'var(--color-accent)',
              whiteSpace: 'nowrap'
            }}>
              EduHub
            </span>
          </div>
        )}
      </div>

      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map((item) => {
          const itemStyle = (isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: collapsed ? '10px 13px' : '10px 14px',
            borderRadius: 10,
            marginBottom: 4,
            textDecoration: 'none',
            color: isActive ? '#fff' : (item.highlight || 'var(--color-text-muted)'),
            background: isActive ? (item.highlight || 'var(--color-accent)') : 'transparent',
            fontWeight: isActive ? 700 : (item.highlight ? 600 : 500),
            fontFamily: 'DM Sans, sans-serif',
            fontSize: 14,
            boxShadow: isActive ? `0 4px 15px ${item.highlight ? item.highlight + '55' : 'rgba(34,197,94,0.3)'}` : 'none',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          })

          // Tashqi havola (Django admin) — router emas, yangi tabda ochiladi.
          if (item.external) {
            return (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={itemStyle(false)}
                title={collapsed ? item.label : undefined}
              >
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && (
                  <>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                    <ExternalLink size={13} style={{ flexShrink: 0, marginLeft: 'auto', opacity: 0.6 }} />
                  </>
                )}
              </a>
            )
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              style={({ isActive }) => itemStyle(isActive)}
              title={collapsed ? item.label : undefined}
            >
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div style={{
        borderTop: '1px solid var(--color-border)',
        padding: collapsed ? '12px 8px' : '12px 12px',
        marginTop: 'auto',
      }}>
        <button
          onClick={handleLogout}
          title="Chiqish"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            padding: collapsed ? '10px 10px' : '10px 12px',
            borderRadius: 10,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-danger)',
            fontSize: 14,
            fontWeight: 600,
            marginBottom: 8,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.05)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={18} style={{ flexShrink: 0 }} />
          {!collapsed && 'Chiqish'}
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: collapsed ? 'transparent' : 'var(--color-surface)',
          border: collapsed ? 'none' : '1px solid var(--color-border)',
          borderRadius: 12,
          padding: collapsed ? '0' : '10px 12px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: 36, height: 36, flexShrink: 0,
            background: 'var(--color-accent)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 800, color: '#fff',
          }}>
            {getInitials(user?.fullName)}
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.fullName || user?.username}
              </p>
              <span style={{
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--color-accent)',
                opacity: 0.6,
                marginLeft: 'auto',
                textAlign: 'right',
                marginTop: 2,
              }}>
                {roleLabel(user?.role)}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
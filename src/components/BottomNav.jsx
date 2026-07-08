import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, BookOpen, PenTool, MessageCircle, User } from 'lucide-react'

const BottomNav = ({ className = '' }) => {
  const items = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' },
    { icon: <BookOpen size={20} />,        label: 'Darslar',   path: '/school' },
    { icon: <PenTool size={20} />,         label: 'Testlar',   path: '/programming' },
    { icon: <MessageCircle size={20} />,   label: 'Chat',      path: '/chat' },
    { icon: <User size={20} />,            label: 'Profil',    path: '/profile' },
  ]

  return (
    <nav className={`fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around z-50 md:hidden ${className}`}
         style={{
           height: '60px',
           paddingBottom: 'env(safe-area-inset-bottom)',
           boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
         }}>
      {items.map((item, idx) => (
        <NavLink
          key={idx}
          to={item.path}
          className={({ isActive }) => `
            flex flex-col items-center justify-center gap-1 transition-colors
            ${isActive ? 'text-accent' : 'text-text-muted'}
          `}
        >
          {item.icon}
          <span className="text-[10px] font-medium">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default BottomNav
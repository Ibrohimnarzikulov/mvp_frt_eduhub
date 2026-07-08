import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'

const pageTitles = {
  '/dashboard':          'Dashboard',
  '/admin/dashboard':    'Admin Paneli',
  '/teacher/dashboard':  "O'qituvchi Paneli",
  '/student/dashboard':  "O'quvchi Paneli",
  '/school':             'Maktab Moduli',
  '/programming':        'Dasturlash',
  '/videos':             'Video Darslar',
  '/chat':               'Chat',
  '/leaderboard':        'Reyting',
  '/profile':            'Profil',
  '/payment':            "To'lov",
}

const DashboardLayout = () => {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] || 'EduHub'

  return (
    <div className="flex min-h-screen bg-bg">
      <div className="hidden md:flex">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <Navbar pageTitle={title} />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <BottomNav className="md:hidden" />
    </div>
  )
}

export default DashboardLayout

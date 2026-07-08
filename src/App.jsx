import React, { useEffect } from 'react'
import { initTelegram } from './telegram'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppProvider } from './context/AppContext'

import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute  from './components/ProtectedRoute'

import Landing          from './pages/Landing'
import Login            from './pages/Login'
import Register         from './pages/Register'
import School           from './pages/School'
import Programming      from './pages/Programming'
import VideoLessons     from './pages/VideoLessons'
import Chat             from './pages/Chat'
import Leaderboard      from './pages/Leaderboard'
import Profile          from './pages/Profile'
import Payment          from './pages/Payment'
import AdminDashboard   from './pages/dashboard/AdminDashboard'
import TeacherDashboard from './pages/dashboard/TeacherDashboard'
import StudentDashboard from './pages/dashboard/StudentDashboard'

// Role-based /dashboard redirect
const DashboardRedirect = () => {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin')   return <Navigate to="/admin/dashboard"   replace />
  if (user.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />
  return <Navigate to="/student/dashboard" replace />
}

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/"        element={<Landing />} />
    <Route path="/login"   element={<Login />}   />
    <Route path="/register" element={<Register />} />

    {/* Role redirect */}
    <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

    {/* Protected — all roles with layout */}
    <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route path="/school"      element={<School />} />
      <Route path="/programming" element={<Programming />} />
      <Route path="/videos"      element={<VideoLessons />} />
      <Route path="/chat"        element={<Chat />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/profile"     element={<Profile />} />
      <Route path="/payment"     element={<Payment />} />

      {/* Role-specific dashboards */}
      <Route path="/admin/dashboard"   element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/teacher/dashboard" element={<ProtectedRoute role="teacher"><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
    </Route>

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)

const App = () => {
  useEffect(() => {
    initTelegram()
  }, [])

  return (
    <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <AppRoutes />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3500,
              style: {
                background: 'var(--color-card)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-accent)',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: 14,
                borderRadius: 12,
              },
            }}
          />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
    </BrowserRouter>
  )
}

export default App

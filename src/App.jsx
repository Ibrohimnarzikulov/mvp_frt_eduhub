

import { Routes, Route, Navigate } from 'react-router-dom'


import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute  from './components/ProtectedRoute'
import { useAuth }     from './context/AuthContext'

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
import CreateTeacher    from './pages/dashboard/CreateTeacher'
import AdminPayments    from './pages/dashboard/AdminPayments'
import TestPage         from './pages/TestPage'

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

    {/* Full-screen test page (outside layout) */}
    <Route path="/test/:testId" element={<ProtectedRoute><TestPage /></ProtectedRoute>} />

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
      <Route path="/admin/create-teacher" element={<ProtectedRoute role="admin"><CreateTeacher /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute role="admin"><AdminPayments /></ProtectedRoute>} />
      <Route path="/teacher/dashboard" element={<ProtectedRoute role="teacher"><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
    </Route>

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)
export default AppRoutes

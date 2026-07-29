import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../api'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export const AppProvider = ({ children }) => {
  const { user }  = useAuth()

  // ── State ────────────────────────────────────────────
  const [courses,       setCourses]       = useState([])
  const [coursesLoaded, setCoursesLoaded] = useState(false)
  const [allUsers,      setAllUsers]      = useState([])
  const [allTests,      setAllTests]      = useState([])
  const [testsLoaded,   setTestsLoaded]   = useState(false)
  const [allScores,     setAllScores]     = useState([])
  const [myScores,      setMyScores]      = useState([])
  const [subjects,      setSubjects]      = useState([])
  const [circles,       setCircles]       = useState([])
  const [assignments,   setAssignments]   = useState([])
  // Bo'lim API'dan javob qaytarganini bildiradi (bo'sh ro'yxat ham "yuklangan").
  const [schoolLoaded,  setSchoolLoaded]  = useState(false)
  const [leaderboard,   setLeaderboard]   = useState([])
  const [conversations, setConversations] = useState([])
  const [myPayments,    setMyPayments]    = useState([])
  const [adminPayments, setAdminPayments] = useState([])
  const [dailyLimit,    setDailyLimit]    = useState({ watched_count: 0, remaining: 3, limit: 3 })
  const [adminStats,    setAdminStats]    = useState({})
  const [appLoading,    setAppLoading]    = useState(false)

  // ── Kurslar (IT) ─────────────────────────────────────
  const fetchCourses = useCallback(async (type) => {
    if (!user) return
    try {
      const data = await api.getCourses(type)
      setCourses(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      if (!e.silent) console.error('Kurslar yuklanmadi:', e)
    } finally {
      setCoursesLoaded(true)
    }
  }, [user])

  const fetchDailyLimit = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getDailyLimit()
      setDailyLimit(data)
    } catch (e) {
      if (!e.silent) console.error('Limit yuklanmadi:', e)
    }
  }, [user])

  // ── Testlar ──────────────────────────────────────────
  const fetchTests = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getTests()
      setAllTests(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      if (!e.silent) console.error('Testlar yuklanmadi:', e)
    } finally {
      setTestsLoaded(true)
    }
  }, [user])

  const addTest = async (payload) => {
    try {
      const created = await api.createTest(payload)
      setAllTests(prev => [created, ...prev])
      return { success: true, data: created }
    } catch (e) {
      return { error: e.data?.error || e.data?.detail || "Test yaratib bo'lmadi" }
    }
  }

  const deleteTest = async (id) => {
    try {
      await api.deleteTest(id)
      setAllTests(prev => prev.filter(t => t.id !== id))
      return { success: true }
    } catch (e) {
      return { error: e.data?.error || 'Xatolik' }
    }
  }

  // ── Natijalar (scores) ───────────────────────────────
  const fetchMyScores = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getMyScores()
      const list = Array.isArray(data) ? data : (data?.results || [])
      setMyScores(list.map(normalizeScore))
    } catch (e) {
      if (!e.silent) console.error('Mening natijalarim yuklanmadi:', e)
    }
  }, [user])

  const fetchAllScores = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getAllScores()
      const list = Array.isArray(data) ? data : (data?.results || [])
      setAllScores(list.map(normalizeScore))
    } catch (e) {
      if (!e.silent) console.error('Barcha natijalar yuklanmadi:', e)
    }
  }, [user])

  // Backend score objectini UI uchun flatlashtiramiz
  const normalizeScore = (s) => ({
    id:     String(s.id),
    userId: String(s.user?.id || s.user_id || s.student?.id || s.student_id || s.userId || ''),
    testId: String(s.test?.id || s.test_id || s.testId || ''),
    score:  Number(s.score ?? 0),
    date:   s.created_at || s.date,
    raw:    s,
  })

  const saveScore = async (studentUid, testId, score) => {
    try {
      const res = await api.saveScore({ student: studentUid, test: testId, score })
      const normalized = normalizeScore(res)
      // Optimistik yangilash
      setAllScores(prev => {
        const idx = prev.findIndex(s => s.userId === normalized.userId && s.testId === normalized.testId)
        if (idx >= 0) {
          const copy = [...prev]
          copy[idx] = normalized
          return copy
        }
        return [normalized, ...prev]
      })
      if (String(studentUid) === String(user?.uid) || String(studentUid) === String(user?.id)) {
        setMyScores(prev => [normalized, ...prev])
      }
      return { success: true, data: normalized }
    } catch (e) {
      return { error: e.data?.error || e.data?.detail || 'Ballni saqlab bo\'lmadi' }
    }
  }

  // ── Maktab moduli ────────────────────────────────────
  const fetchSubjects = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getSubjects()
      setSubjects(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error('Fanlar yuklanmadi:', e)
    } finally {
      setSchoolLoaded(true)
    }
  }, [user])

  const fetchCircles = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getCircles()
      setCircles(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error("To'garaklar yuklanmadi:", e)
    }
  }, [user])

  const fetchAssignments = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getAssignments()
      setAssignments(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error('Vazifalar yuklanmadi:', e)
    }
  }, [user])

  // ── Reyting ──────────────────────────────────────────
  const fetchLeaderboard = useCallback(async (filter) => {
    if (!user) return
    try {
      const data = await api.getLeaderboard(filter)
      setLeaderboard(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error('Reyting yuklanmadi:', e)
    }
  }, [user])

  // ── Chat ─────────────────────────────────────────────
  const fetchConversations = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getConversations()
      setConversations(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error('Suhbatlar yuklanmadi:', e)
    }
  }, [user])

  const getMessages = async (convId) => {
    try {
      const data = await api.getMessages(convId)
      return Array.isArray(data) ? data : (data?.results || [])
    } catch (e) {
      console.error('Xabarlar yuklanmadi:', e)
      return []
    }
  }

  const sendMessage = async (convId, text) => {
    try {
      const res = await api.sendMessage(convId, text)
      return { success: true, data: res }
    } catch (e) {
      return { error: e.data?.error || 'Yuborib bo\'lmadi' }
    }
  }

  // ── To'lov ───────────────────────────────────────────
  const submitPayment = async (formData) => {
    try {
      const res = await api.submitPayment(formData)
      // Tarixni yangilash
      fetchMyPayments()
      return { success: true, data: res }
    } catch (e) {
      return { error: e.data?.error || e.data?.detail || 'Xatolik' }
    }
  }

  const fetchMyPayments = useCallback(async () => {
    if (!user) return
    try {
      const data = await api.getMyPayments()
      setMyPayments(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error("To'lov tarixi yuklanmadi:", e)
    }
  }, [user])

  // ── Admin ────────────────────────────────────────────
  const fetchAdminUsers = useCallback(async () => {
    if (!user || user.role !== 'admin') return
    try {
      const data = await api.adminGetUsers()
      const list = Array.isArray(data) ? data : (data?.results || [])
      setAllUsers(list.map(u => ({
        uid:       String(u.id),
        id:        u.id,
        username:  u.username,
        fullName:  u.full_name || u.username,
        role:      u.role,
        plan:      u.plan,
        track:     u.track,
        grade:     u.grade,
        blocked:   u.is_blocked,
        avatarUrl: u.avatar_url || null,
      })))
    } catch (e) {
      console.error('Foydalanuvchilar yuklanmadi:', e)
    }
  }, [user])

  const fetchAdminPayments = useCallback(async (status) => {
    if (!user || user.role !== 'admin') return
    try {
      const data = await api.adminGetPayments(status)
      setAdminPayments(Array.isArray(data) ? data : (data?.results || []))
    } catch (e) {
      console.error("To'lovlar yuklanmadi:", e)
    }
  }, [user])

  const confirmPayment = async (paymentId, note = '') => {
    try {
      await api.adminPaymentAction(paymentId, 'confirm', note)
      setAdminPayments(prev => prev.filter(p => p.id !== paymentId))
      return { success: true }
    } catch (e) {
      return { error: e.data?.error || "Tasdiqlab bo'lmadi" }
    }
  }

  const rejectPayment = async (paymentId, note = '') => {
    try {
      await api.adminPaymentAction(paymentId, 'reject', note)
      setAdminPayments(prev => prev.filter(p => p.id !== paymentId))
      return { success: true }
    } catch (e) {
      return { error: e.data?.error || "Rad etib bo'lmadi" }
    }
  }

  const fetchAdminStats = useCallback(async () => {
    if (!user || user.role !== 'admin') return
    try {
      const data = await api.adminGetStats()
      setAdminStats(data || {})
    } catch (e) {
      // Stats endpoint bo'lmasa ham, boshqa ma'lumotlardan hisoblab olamiz
      console.warn('Stats endpoint yo\'q, lokal hisoblash')
    }
  }, [user])

  // ── Asosiy yuklash (login qilinganda) ────────────────
  useEffect(() => {
    if (!user) {
      // Logout bo'lganda tozalash
      setCourses([]); setAllUsers([]); setAllTests([]); setAllScores([])
      setMyScores([]); setSubjects([]); setCircles([]); setAssignments([])
      setLeaderboard([]); setConversations([]); setMyPayments([])
      return
    }

    setAppLoading(true)
    Promise.all([
      fetchDailyLimit(),
      fetchCourses(),
      fetchTests(),
      fetchMyScores(),
      fetchSubjects().catch(() => {}),
      fetchCircles().catch(() => {}),
      fetchAssignments().catch(() => {}),
      fetchLeaderboard().catch(() => {}),
      fetchConversations().catch(() => {}),
      fetchMyPayments().catch(() => {}),
    ])
      .catch(e => console.error('Initial load error:', e))
      .finally(() => setAppLoading(false))

    if (user.role === 'admin') {
      fetchAdminUsers()
      fetchAdminStats()
      fetchAllScores()
    } else if (user.role === 'teacher') {
      fetchAllScores()
    }
  }, [user]) // eslint-disable-line

  // ── Darsni ko'rish ───────────────────────────────────
  const watchLesson = async (lessonId) => {
    try {
      const res = await api.watchLesson(lessonId)
      setDailyLimit(res.daily)
      return { success: true, hasTest: res.has_test }
    } catch (err) {
      const error = err.data?.error || 'Xatolik'
      if (error === 'daily_limit') {
        return { error: 'daily_limit', message: err.data?.message }
      }
      if (error === 'plan_required') {
        return { error: 'plan_required', message: err.data?.message }
      }
      return { error, message: err.data?.message }
    }
  }

  // ── Test olish ───────────────────────────────────────
  const getLessonTest = async (lessonId) => {
    try {
      return await api.getLessonTest(lessonId)
    } catch (err) {
      return null
    }
  }

  // ── Test topshirish ──────────────────────────────────
  const submitLessonTest = async (lessonId, answers) => {
    try {
      const res = await api.submitTest(lessonId, answers)
      await fetchCourses()
      return res
    } catch (err) {
      return { error: err.data?.error || 'Xatolik' }
    }
  }

  // ── Admin: foydalanuvchi bloklash ────────────────────
  const createUser = async (payload) => {
    try {
      const res = await api.adminCreateUser(payload)
      await fetchAdminUsers()
      return { success: true, data: res.user || res }
    } catch (e) {
      return { error: e.data?.error || e.data?.detail || "Foydalanuvchi yaratib bo'lmadi" }
    }
  }

  const blockUser = async (userId) => {
    try {
      await api.adminBlockUser(userId, 'block')
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: true } : u))
      return { success: true }
    } catch (err) {
      return { error: err.data?.error || 'Xatolik' }
    }
  }

  const unblockUser = async (userId) => {
    try {
      await api.adminBlockUser(userId, 'unblock')
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: false } : u))
      return { success: true }
    } catch (err) {
      return { error: err.data?.error || 'Xatolik' }
    }
  }

  const cancelSubscription = async (userId) => {
    try {
      await api.adminCancelSubscription(userId)
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, plan: 'free' } : u))
      return { success: true }
    } catch (err) {
      return { error: err.data?.error || 'Xatolik' }
    }
  }

  // ── Baho hisoblash ───────────────────────────────────
  const getLetter = (score) => {
    if (score >= 86) return 'A'
    if (score >= 71) return 'B'
    if (score >= 56) return 'C'
    if (score >= 41) return 'D'
    return 'F'
  }

  // ── Hisoblangan qiymatlar ────────────────────────────
  const allLessons     = courses.flatMap(c => c.lessons || [])
  const watchedLessons = allLessons
    .filter(l => ['watched', 'passed'].includes(l.progress?.status))
    .map(l => l.id)

  // Student o'zining natijalari
  const getStudentScores = (uid) => {
    if (!uid) return []
    const targetUid = String(uid)
    return myScores
      .filter(s => s.userId === targetUid)
      .map(s => ({
        id:     s.id,
        testId: s.testId,
        score:  s.score,
        userId: targetUid,
        date:   s.date,
      }))
  }

  const getAvgScore = (uid) => {
    const list = getStudentScores(uid)
    if (!list.length) return 0
    return Math.round(list.reduce((s, x) => s + x.score, 0) / list.length)
  }

  return (
    <AppContext.Provider value={{
      // data
      courses, allUsers, allTests, allScores, myScores,
      subjects, circles, assignments, leaderboard,
      conversations, myPayments, adminPayments,
      dailyLimit, adminStats, appLoading,
      schoolLoaded, coursesLoaded, testsLoaded,
      // fetchers
      fetchCourses, fetchDailyLimit, fetchTests, fetchMyScores, fetchAllScores,
      fetchSubjects, fetchCircles, fetchAssignments, fetchLeaderboard,
      fetchConversations, fetchMyPayments,
      fetchAdminUsers, fetchAdminStats, fetchAdminPayments,
      // actions
      watchLesson, getLessonTest, submitLessonTest,
      blockUser, unblockUser, cancelSubscription, createUser,
      addTest, deleteTest, saveScore,
      submitPayment, confirmPayment, rejectPayment,
      getMessages, sendMessage,
      getLetter,
      // computed
      allLessons, watchedLessons, getStudentScores, getAvgScore,
    }}>
      {children}
    </AppContext.Provider>
  )
}

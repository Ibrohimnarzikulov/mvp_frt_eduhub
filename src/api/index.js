import axiosInstance from './Axiosinstance'
import axios from 'axios'

const publicAxios = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://158.220.112.6:2343/api',
  headers: { 'Content-Type': 'application/json' },
})

publicAxios.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    if (status === 404) {
      return Promise.reject({ status, data, silent: true })
    }
    return Promise.reject({ status, data })
  }
)

export const api = {
  // ── Auth (token shart emas) ──────────────────────────
  login:        (data)    => publicAxios.post('/auth/login/', data),
  register:     (data)    => publicAxios.post('/auth/register/', data),
  refreshToken: (refresh) => publicAxios.post('/auth/token/refresh/', { refresh }),

  // ── Auth (token kerak) ───────────────────────────────
  getProfile:     ()     => axiosInstance.get('/auth/profile/'),
  updateProfile:  (data) => axiosInstance.patch('/auth/profile/', data,
    data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined),
  changePassword: (data) => axiosInstance.post('/auth/password/change/', data),

  // ── Kurslar (IT) ─────────────────────────────────────
  getCourses:    (type) => axiosInstance.get('/courses/', { params: type ? { type } : {} }),
  getDailyLimit: ()     => axiosInstance.get('/courses/daily-limit/'),
  watchLesson:   (id)   => axiosInstance.post(`/courses/lessons/${id}/watch/`),
  getLessonTest: (id)   => axiosInstance.get(`/courses/lessons/${id}/test/`),
  submitTest:    (id, answers) => axiosInstance.post(`/courses/lessons/${id}/test/submit/`, { answers }),

  // ── Maktab moduli (fanlar / vazifalar / to'garaklar) ─
  getSubjects:    ()     => axiosInstance.get('/school/subjects/'),
  getAssignments: ()     => axiosInstance.get('/school/assignments/'),
  getCircles:     ()     => axiosInstance.get('/school/circles/'),
  getSchoolTests: ()     => axiosInstance.get('/school/tests/'),

  // ── Testlar (umumiy) ─────────────────────────────────
  getTests:     ()     => axiosInstance.get('/tests/'),
  getTest:      (id)   => axiosInstance.get(`/tests/${id}/`),
  createTest:   (data) => axiosInstance.post('/tests/', data),
  deleteTest:   (id)   => axiosInstance.delete(`/tests/${id}/`),

  // ── Natijalar (scores) ───────────────────────────────
  getMyScores:   ()       => axiosInstance.get('/scores/my/'),
  getAllScores:  ()       => axiosInstance.get('/scores/'),
  saveScore:     (data)   => axiosInstance.post('/scores/', data),

  // ── Reyting ──────────────────────────────────────────
  getLeaderboard: (filter) => axiosInstance.get('/leaderboard/', { params: filter && filter !== 'all' ? { track: filter } : {} }),

  // ── To'lov ───────────────────────────────────────────
  submitPayment: (formData) => axiosInstance.post('/payments/submit/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMyPayments: ()         => axiosInstance.get('/payments/my/'),

  // ── Chat ─────────────────────────────────────────────
  getConversations: () => axiosInstance.get('/chat/conversations/'),
  getMessages:       (convId) => axiosInstance.get(`/chat/conversations/${convId}/messages/`),
  sendMessage:      (convId, text) => axiosInstance.post(`/chat/conversations/${convId}/messages/`, { text }),

  // ── Admin ────────────────────────────────────────────
  adminGetUsers:       ()                 => axiosInstance.get('/auth/admin/users/'),
  adminGetUser:        (id)               => axiosInstance.get(`/auth/admin/users/${id}/`),
  adminCreateUser:     (data)             => axiosInstance.post('/auth/admin/users/create/', data),
  adminUpdateUser:     (id, data)         => axiosInstance.post(`/auth/admin/users/${id}/update/`, data),
  adminBlockUser:      (id, action)       => axiosInstance.post(`/auth/admin/users/${id}/block/`, { action }),
  adminCancelSubscription: (id)           => axiosInstance.post(`/auth/admin/users/${id}/cancel-subscription/`),
  adminGetPayments:    (status)           => axiosInstance.get('/payments/admin/', { params: { status: status || 'pending' } }),
  adminPaymentAction:  (id, action, note) => axiosInstance.post(`/payments/admin/${id}/action/`, { action, note }),
  adminGetLessonTest:  (lessonId)         => axiosInstance.get(`/courses/admin/lessons/${lessonId}/test/`),
  adminSaveLessonTest: (lessonId, data)   => axiosInstance.post(`/courses/admin/lessons/${lessonId}/test/`, data),
  adminGetCourses:     ()                 => axiosInstance.get('/courses/admin/'),
  adminGetProgress:    ()                 => axiosInstance.get('/courses/admin/progress/'),
  adminGetStats:       ()                 => axiosInstance.get('/auth/admin/stats/'),
}

import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_URL || "http://158.220.112.6:2343/api";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token"); // ✅ access_token
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Token refresh (401 bo'lganda avtomatik yangilash) ──────────────
// Access token ~1 soatda tugaydi. 401 kelganda refresh_token orqali
// yangi access olamiz va so'rovni bir marta qayta yuboramiz.
let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) throw new Error("no refresh token");
  // Bir vaqtning o'zida bir nechta 401 bo'lsa ham, faqat bitta refresh so'rovi
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${BASE_URL}/auth/token/refresh/`, { refresh })
      .then((res) => {
        const access = res.data?.access;
        if (!access) throw new Error("no access in refresh response");
        localStorage.setItem("access_token", access);
        return access;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

axiosInstance.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const original = error.config;

    // 401 — access token eskirgan bo'lishi mumkin, bir marta yangilab ko'ramiz
    if (status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        const access = await refreshAccessToken();
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(original);
      } catch {
        // Refresh ham ishlamadi — sessiyani tozalab, login sahifasiga yuboramiz
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
        return Promise.reject({ status, data });
      }
    }

    // 404 — endpoint hali backend'da yo'q, jim qaytaramiz
    if (status === 404) {
      return Promise.reject({ status, data, silent: true });
    }
    return Promise.reject({ status, data });
  }
);

export default axiosInstance;

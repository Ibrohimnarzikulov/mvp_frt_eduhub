import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://158.220.112.6:7081/api",
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token"); // ✅ access_token
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    // 404 — endpoint hali backend'da yo'q, jim qaytaramiz
    if (status === 404) {
      return Promise.reject({ status, data, silent: true });
    }
    return Promise.reject({ status, data });
  }
);

export default axiosInstance;
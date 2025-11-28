// frontend/src/api/axios.js
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:4000/api",
  withCredentials: true,
});

// Request interceptor: attach token from localStorage to every request
API.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        if (config.headers && config.headers.Authorization) {
          delete config.headers.Authorization;
        }
      }
    } catch (err) {
      console.warn("axios request interceptor error:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: central 401 handling (optional UX)
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401) {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (API.defaults.headers && API.defaults.headers.common) {
          delete API.defaults.headers.common["Authorization"];
        }
      } catch (e) {
        // ignore
      }
      console.warn("API: 401 Unauthorized — token cleared from localStorage");
    }
    return Promise.reject(err);
  }
);

export default API;

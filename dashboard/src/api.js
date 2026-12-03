import axios from "axios";

const normalizeUrl = (url) => (url || "").replace(/\/+$/, "");

const API_BASE = normalizeUrl(
  process.env.REACT_APP_API_URL || "https://zerodha-project-1-xavt.onrender.com"
);
const FRONTEND_URL = normalizeUrl(
  process.env.REACT_APP_FRONTEND_URL || "https://zerodha-project-2-fiwm.onrender.com"
);

const api = axios.create({
  baseURL: API_BASE,
  timeout: 45000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("zerodha_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export { API_BASE, FRONTEND_URL };
export default api;

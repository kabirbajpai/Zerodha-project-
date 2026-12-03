const normalizeUrl = (url) => (url || "").replace(/\/+$/, "");

export const API_BASE = normalizeUrl(
  process.env.REACT_APP_API_URL || "https://zerodha-project-1-xavt.onrender.com"
);

export const DASHBOARD_URL = normalizeUrl(
  process.env.REACT_APP_DASHBOARD_URL || "https://zerodha-project-2z.onrender.com"
);

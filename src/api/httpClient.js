import axios from "axios";

const rawBase = import.meta.env.VITE_API_BASE_URL ?? "";
const baseURL = typeof rawBase === "string" ? rawBase.replace(/\/$/, "") : "";

/**
 * Shared axios instance for admin API calls.
 * Set `VITE_API_BASE_URL` (e.g. `http://localhost:4000`) — omit or leave empty to use same-origin paths.
 */
export const http = axios.create({
  baseURL: baseURL || undefined,
  headers: { "Content-Type": "application/json" },
  timeout: 60_000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

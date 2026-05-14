import { Navigate, useLocation } from "react-router-dom";

/**
 * Client-side gate for authenticated areas. Reads `localStorage.token` (set after successful login in `api/auth.js`).
 * Pair with the `401` response interceptor in `api/httpClient.js` so expired sessions clear and redirect.
 *
 * Public surfaces (`/login`, `/register`, `/forgot/*`) stay outside this wrapper — see `App.jsx`.
 */
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

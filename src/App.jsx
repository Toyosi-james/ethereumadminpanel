import { Routes, Route, Navigate } from "react-router-dom";
// When backend sessions are live: import ProtectedRoute from "./components/auth/ProtectedRoute";
// and wrap dashboard/profile/notifications/settings + each `/action/*` route, e.g.
// element={<ProtectedRoute><DashboardHome /></ProtectedRoute>}
import Login from "./Login";
import Register from "./Register";
import ForgotPassword from "./ForgotPassword";
import ResetPasswordPage from "./ResetPasswordPage";
import DashboardHome from "./pages/dashboard/DashboardHome";
import CryptoMarketsPage from "./pages/dashboard/CryptoMarketsPage";
import UpdatesPage from "./pages/dashboard/UpdatesPage";
import AdminProfilePage from "./pages/dashboard/AdminProfilePage";
import NotificationsPage from "./pages/dashboard/NotificationsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import UpdatePasswordPage from "./pages/dashboard/UpdatePasswordPage";
import UpdatePinPage from "./pages/dashboard/UpdatePinPage";
import SetNewPasswordPage from "./pages/dashboard/SetNewPasswordPage";
import SetNewPinPage from "./pages/dashboard/SetNewPinPage";
import CreatePinPage from "./pages/dashboard/CreatePinPage";
import QuickActionStandalonePage from "./pages/actions/QuickActionStandalonePage";
import AdminWithdrawalPage from "./pages/actions/AdminWithdrawalPage";
import EthWithdrawalPage from "./pages/actions/EthWithdrawalPage";
import Erc20WithdrawalPage from "./pages/actions/Erc20WithdrawalPage";
import CheckBalancePage from "./pages/actions/CheckBalancePage";
import EthCheckBalancePage from "./pages/actions/EthCheckBalancePage";
import Erc20CheckBalancePage from "./pages/actions/Erc20CheckBalancePage";
import UpdateWalletStatusPage from "./pages/actions/UpdateWalletStatusPage";
import UpdateGeneratedWalletStatusPage from "./pages/actions/UpdateGeneratedWalletStatusPage";
import UpdateFeeDeductionPage from "./pages/actions/UpdateFeeDeductionPage";

/**
 * Application route table (React Router).
 *
 * **`ProtectedRoute` is disabled until backend auth is wired** — see commented import above.
 * The **`401` interceptor** in `api/httpClient.js` may still redirect to `/login`; disable or adjust there if it interferes during local UI-only work.
 *
 * Background artwork: `components/layout/actionPageBackdrops.jsx` (`ocean` / `mesh` on standalone routes).
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/forgot/reset" element={<ResetPasswordPage />} />
      {/* Quick actions: top-level paths — specific pages before the generic `:actionId` route */}
      <Route path="/action/check-balance" element={<CheckBalancePage />} />
      <Route path="/action/check-balance/eth" element={<EthCheckBalancePage />} />
      <Route path="/action/check-balance/erc20" element={<Erc20CheckBalancePage />} />
      <Route path="/action/update-wallet-status" element={<UpdateWalletStatusPage />} />
      <Route path="/action/update-generated-wallet-status" element={<UpdateGeneratedWalletStatusPage />} />
      <Route path="/action/update-fee-deduction" element={<UpdateFeeDeductionPage />} />
      <Route path="/action/admin-withdrawal" element={<AdminWithdrawalPage />} />
      <Route path="/action/admin-withdrawal/eth" element={<EthWithdrawalPage />} />
      <Route path="/action/admin-withdrawal/erc20" element={<Erc20WithdrawalPage />} />
      <Route path="/action/:actionId" element={<QuickActionStandalonePage />} />
      <Route path="/dashboard" element={<DashboardHome />} />
      <Route path="/markets" element={<CryptoMarketsPage />} />
      <Route path="/updates" element={<UpdatesPage />} />
      <Route path="/profile" element={<AdminProfilePage />} />
      <Route path="/dashboard/profile" element={<Navigate to="/profile" replace />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/dashboard/notifications" element={<Navigate to="/notifications" replace />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/settings/create-pin" element={<CreatePinPage />} />
      <Route path="/settings/update-password/new" element={<SetNewPasswordPage />} />
      <Route path="/settings/update-password" element={<UpdatePasswordPage />} />
      <Route path="/settings/update-pin/new" element={<SetNewPinPage />} />
      <Route path="/settings/update-pin" element={<UpdatePinPage />} />
      <Route path="/dashboard/settings" element={<Navigate to="/settings" replace />} />
    </Routes>
  );
}

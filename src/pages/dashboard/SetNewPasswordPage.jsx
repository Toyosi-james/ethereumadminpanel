import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import SettingsFlowToast from "../../components/settings/SettingsFlowToast";
import { FieldShell, labelCls } from "../../components/settings/SettingsFormField";
import { submitAdminPasswordChange } from "../../api/adminSettings";
import { STORAGE_VERIFIED_PASSWORD_TOKEN } from "../../lib/settingsVerifyStorage";
import { useSettingsToastAutoDismiss, userFacingErrorMessage } from "../../lib/settingsNotification";
import { withdrawalFieldBase as fieldBase, withdrawalFormCard as formCard } from "../actions/withdrawalFormUi";

const DONE_TOAST_MS = 3200;

export default function SetNewPasswordPage() {
  const { dark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const fromState = location.state?.token;
  let stored = "";
  try {
    stored = sessionStorage.getItem(STORAGE_VERIFIED_PASSWORD_TOKEN) || "";
  } catch {
    stored = "";
  }
  const token =
    typeof fromState === "string" && fromState.trim()
      ? fromState.trim()
      : stored.trim();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const [toastOpen, setToastOpen] = useState(false);
  const [toastEntered, setToastEntered] = useState(false);
  const [toastKey, setToastKey] = useState(0);
  const [toastPayload, setToastPayload] = useState({
    variant: /** @type {'info' | 'success' | 'error'} */ ("success"),
    title: "",
    subtitle: "",
  });
  const doneTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toastOpen) {
      setToastEntered(false);
      return;
    }
    const id = requestAnimationFrame(() => setToastEntered(true));
    return () => cancelAnimationFrame(id);
  }, [toastOpen, toastKey]);

  const pushToast = useCallback((variant, title, subtitle) => {
    setToastPayload({ variant, title, subtitle });
    setToastEntered(false);
    setToastOpen(true);
    setToastKey((k) => k + 1);
  }, []);

  useSettingsToastAutoDismiss(toastOpen, setToastOpen, toastKey, toastPayload.variant);

  if (!token || typeof token !== "string" || !token.trim()) {
    return <Navigate to="/settings/update-password" replace />;
  }

  async function savePassword(e) {
    e.preventDefault();
    if (!password || password !== confirm) {
      pushToast("error", "Passwords must match.", "");
      return;
    }
    setLoading(true);
    try {
      await submitAdminPasswordChange({ token, newPassword: password });
      try {
        sessionStorage.removeItem(STORAGE_VERIFIED_PASSWORD_TOKEN);
      } catch {
        /* ignore */
      }
      pushToast("success", "Updated successfully", "Your password was saved.");
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      doneTimerRef.current = setTimeout(() => {
        navigate("/dashboard", { replace: true });
        doneTimerRef.current = null;
      }, DONE_TOAST_MS);
    } catch (err) {
      pushToast("error", userFacingErrorMessage(err), "");
    } finally {
      setLoading(false);
    }
  }

  return (
    <StandaloneActionLayout
      footer={<ConsoleFooter />}
      mainMaxClass="w-full max-w-none"
      mainFill
      denseMain
      backdrop="ocean"
      headerBackTo="/settings"
      headerBackLabel="Settings"
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-14">
          <div className="w-full max-w-md text-center">
            <form
              onSubmit={savePassword}
              autoComplete="off"
              aria-busy={loading}
              className={
                dark
                  ? `${formCard(true)} relative !mt-0 mx-auto w-full overflow-hidden duration-500`
                  : [
                      "relative !mt-0 mx-auto w-full min-w-0 max-w-[min(440px,calc(100vw-1.25rem))] overflow-hidden rounded-2xl border-2 border-slate-400/85 bg-gradient-to-br from-slate-50 via-white to-violet-50/60 p-6 text-slate-900 shadow-[0_20px_50px_-18px_rgba(91,33,182,0.18),0_12px_36px_-20px_rgba(15,23,42,0.1)] ring-1 ring-violet-200/40 transition duration-500 sm:max-w-[min(440px,calc(100vw-2rem))] sm:p-7 md:p-7",
                    ].join(" ")
              }
            >
              {dark ? (
                <>
                  <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-violet-600/18 blur-3xl" aria-hidden />
                  <div className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-cyan-500/10 blur-3xl" aria-hidden />
                </>
              ) : null}

              <div className="relative z-10">
                <div className="relative mb-8 text-center">
                  {!dark ? (
                    <div
                      className="pointer-events-none absolute -left-6 -right-6 -top-4 h-24 bg-[radial-gradient(ellipse_80%_100%_at_50%_0%,rgba(124,58,237,0.12),transparent_65%)]"
                      aria-hidden
                    />
                  ) : null}
                  <p
                    className={`relative text-[10px] font-semibold uppercase tracking-[0.22em] ${dark ? "dash-text-subtle" : "text-slate-600"}`}
                  >
                    Security · New password
                  </p>
                  <h1 className={`relative mt-2 text-lg font-bold tracking-tight sm:text-xl ${dark ? "text-white" : "text-slate-900"}`}>
                    Create new password
                  </h1>
                  <div
                    className={`relative mx-auto mt-4 h-0.5 max-w-[7rem] rounded-full ${dark ? "bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" : "bg-gradient-to-r from-transparent via-violet-500/35 to-transparent"}`}
                    aria-hidden
                  />
                </div>

                <div className="min-w-0 w-full space-y-5 text-left">
                  <div>
                    <label htmlFor="new-password-field" className={labelCls(dark)}>
                      Enter your new password
                    </label>
                    <FieldShell dark={dark}>
                      <div
                        className={`flex items-stretch rounded-[10px] ${dark ? "bg-[#0c0c14]/90" : "bg-slate-100/90 ring-1 ring-slate-300/40"}`}
                      >
                        <span
                          className={`flex shrink-0 items-center border-r px-3 py-3 sm:px-3.5 ${
                            dark ? "border-white/[0.08] text-violet-300/90" : "border-slate-400 bg-slate-100 text-violet-800"
                          }`}
                          aria-hidden
                        >
                          <KeyRound className="h-4 w-4 opacity-95 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} />
                        </span>
                        <input
                          id="new-password-field"
                          type="password"
                          name="newPassword"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="New password"
                          disabled={loading}
                          className={`${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 text-[13px] focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`}
                        />
                      </div>
                    </FieldShell>
                  </div>

                  <div>
                    <label htmlFor="confirm-password-field" className={labelCls(dark)}>
                      Confirm your new password
                    </label>
                    <FieldShell dark={dark}>
                      <div
                        className={`flex items-stretch rounded-[10px] ${dark ? "bg-[#0c0c14]/90" : "bg-slate-100/90 ring-1 ring-slate-300/40"}`}
                      >
                        <span
                          className={`flex shrink-0 items-center border-r px-3 py-3 sm:px-3.5 ${
                            dark ? "border-white/[0.08] text-violet-300/90" : "border-slate-400 bg-slate-100 text-violet-800"
                          }`}
                          aria-hidden
                        >
                          <KeyRound className="h-4 w-4 opacity-95 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} />
                        </span>
                        <input
                          id="confirm-password-field"
                          type="password"
                          name="confirmPassword"
                          autoComplete="new-password"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value)}
                          placeholder="Confirm new password"
                          disabled={loading}
                          className={`${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 text-[13px] focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`}
                        />
                      </div>
                    </FieldShell>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  aria-label={loading ? "Saving password" : "Submit new password"}
                  className="mt-8 flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#22d3ee] py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgba(109,40,217,0.55)] ring-1 ring-white/15 transition enabled:hover:brightness-110 enabled:hover:shadow-[0_18px_44px_-14px_rgba(109,40,217,0.5)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-12 sm:py-3"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden />
                      <span>Processing…</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-5 w-5 shrink-0 opacity-95" aria-hidden />
                      <span>Submit</span>
                    </>
                  )}
                </button>

                <p className="mt-5 text-center">
                  <button
                    type="button"
                    className={`text-[11px] font-medium underline decoration-dotted underline-offset-[3px] transition hover:decoration-solid ${dark ? "text-violet-300/90 hover:text-violet-200" : "text-violet-700/90 hover:text-violet-900"}`}
                    onClick={() => {
                      try {
                        sessionStorage.removeItem(STORAGE_VERIFIED_PASSWORD_TOKEN);
                      } catch {
                        /* ignore */
                      }
                      navigate("/settings/update-password", { replace: true });
                    }}
                  >
                    Verify a different token
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>

        <SettingsFlowToast
          dark={dark}
          open={toastOpen}
          entered={toastEntered}
          variant={toastPayload.variant}
          title={toastPayload.title}
          subtitle={toastPayload.subtitle}
        />
      </div>
    </StandaloneActionLayout>
  );
}

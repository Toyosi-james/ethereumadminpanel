import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import SettingsFlowToast from "../../components/settings/SettingsFlowToast";
import { FieldShell, labelCls } from "../../components/settings/SettingsFormField";
import {
  requestAdminPasswordTokenEmail,
  verifyAdminSettingsToken,
} from "../../api/adminSettings";
import { STORAGE_VERIFIED_PASSWORD_TOKEN } from "../../lib/settingsVerifyStorage";
import { useSettingsToastAutoDismiss, userFacingErrorMessage } from "../../lib/settingsNotification";
import { withdrawalFieldBase as fieldBase, withdrawalFormCard as formCard } from "../actions/withdrawalFormUi";

/**
 * Request email token → enter token → verify → Next → set new password route.
 * Notices use the same fixed toast pattern as treasury quick actions (e.g. Update wallet status).
 */
export default function UpdatePasswordPage() {
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const [toastOpen, setToastOpen] = useState(false);
  const [toastEntered, setToastEntered] = useState(false);
  const [toastKey, setToastKey] = useState(0);
  const [toastPayload, setToastPayload] = useState({
    variant: /** @type {'info' | 'success' | 'error'} */ ("info"),
    title: "",
    subtitle: "",
  });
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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await requestAdminPasswordTokenEmail();
        if (cancelled) return;
        pushToast(
          "info",
          "Check your email",
          "A verification token was sent to your mail. Please check your inbox.",
        );
      } catch (err) {
        if (cancelled) return;
        pushToast("error", userFacingErrorMessage(err), "");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pushToast]);

  async function onVerify(e) {
    e.preventDefault();
    if (!token.trim()) {
      pushToast("error", "Enter the verification token from your email.", "");
      return;
    }
    setVerifying(true);
    try {
      await verifyAdminSettingsToken({ token, purpose: "password" });
      pushToast(
        "success",
        "Token verification successful",
        "Tap Next to choose your new password.",
      );
      setVerified(true);
    } catch (err) {
      pushToast("error", userFacingErrorMessage(err), "");
    } finally {
      setVerifying(false);
    }
  }

  function onNext() {
    const t = token.trim();
    try {
      sessionStorage.setItem(STORAGE_VERIFIED_PASSWORD_TOKEN, t);
    } catch {
      /* ignore */
    }
    navigate("/settings/update-password/new", { state: { token: t } });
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
              onSubmit={onVerify}
              autoComplete="off"
              aria-busy={verifying}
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
                    Security · Password
                  </p>
                  <h1 className={`relative mt-2 text-lg font-bold tracking-tight sm:text-xl ${dark ? "text-white" : "text-slate-900"}`}>
                    Update password
                  </h1>
                  <div
                    className={`relative mx-auto mt-4 h-0.5 max-w-[7rem] rounded-full ${dark ? "bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" : "bg-gradient-to-r from-transparent via-violet-500/35 to-transparent"}`}
                    aria-hidden
                  />
                </div>

                <div className="min-w-0 w-full space-y-5 text-left">
                  <div>
                    <label htmlFor="update-password-token" className={labelCls(dark)}>
                      Enter verification token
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
                          <ShieldCheck className="h-4 w-4 opacity-95 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} />
                        </span>
                        <input
                          id="update-password-token"
                          name="verificationToken"
                          autoComplete="one-time-code"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          placeholder="Paste token from email"
                          disabled={verifying || verified}
                          spellCheck={false}
                          className={`${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 font-mono text-[13px] tracking-tight focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`}
                        />
                      </div>
                    </FieldShell>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={verifying || verified}
                  aria-label={verifying ? "Verifying token" : verified ? "Verified" : "Verify token"}
                  className="mt-8 flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#22d3ee] py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgba(109,40,217,0.55)] ring-1 ring-white/15 transition enabled:hover:brightness-110 enabled:hover:shadow-[0_18px_44px_-14px_rgba(109,40,217,0.5)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-12 sm:py-3"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden />
                      <span>Verifying…</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-5 w-5 shrink-0 opacity-95" aria-hidden />
                      <span>Verify token</span>
                    </>
                  )}
                </button>

                {verified ? (
                  <button
                    type="button"
                    onClick={onNext}
                    className="mt-4 flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border border-white/15 bg-[color-mix(in_srgb,var(--dash-surface)_88%,transparent)] py-2.5 text-sm font-semibold dash-text shadow-sm ring-1 ring-violet-400/25 transition hover:brightness-110 dark:bg-white/[0.06] dark:text-white sm:min-h-12 sm:py-3"
                  >
                    Next
                  </button>
                ) : null}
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

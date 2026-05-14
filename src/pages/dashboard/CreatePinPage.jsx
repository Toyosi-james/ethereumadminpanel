import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import SettingsFlowToast from "../../components/settings/SettingsFlowToast";
import { FieldShell, labelCls } from "../../components/settings/SettingsFormField";
import { createAdminInitialPin } from "../../api/adminSettings";
import { STORAGE_PIN_CONFIGURED_CLIENT } from "../../lib/settingsVerifyStorage";
import { useSettingsToastAutoDismiss, userFacingErrorMessage } from "../../lib/settingsNotification";
import { withdrawalFieldBase as fieldBase, withdrawalFormCard as formCard } from "../actions/withdrawalFormUi";

const DONE_TOAST_MS = 3200;

/**
 * First-time PIN — no email/token step; same shell as new-password flow.
 * Backend: POST /admin/settings/create-pin · `{ newPin }`
 */
export default function CreatePinPage() {
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const [toastOpen, setToastOpen] = useState(false);
  const [toastEntered, setToastEntered] = useState(false);
  const [toastKey, setToastKey] = useState(0);
  const [toastPayload, setToastPayload] = useState({
    variant: /** @type {'success' | 'error' | 'info'} */ ("success"),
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

  const inputClass = `${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 text-[13px] focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm tracking-[0.2em] font-mono dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`;

  async function onSubmit(e) {
    e.preventDefault();
    if (!pin || pin !== confirm) {
      pushToast("error", "PINs must match.", "");
      return;
    }
    setLoading(true);
    try {
      await createAdminInitialPin({ newPin: pin });
      try {
        sessionStorage.setItem(STORAGE_PIN_CONFIGURED_CLIENT, "1");
      } catch {
        /* ignore */
      }
      pushToast(
        "success",
        "PIN created successfully",
        "You will be directed to the dashboard shortly.",
      );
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
      backdrop="mesh"
      headerBackTo="/settings"
      headerBackLabel="Settings"
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-14">
          <div className="w-full max-w-md text-center">
            <form
              onSubmit={onSubmit}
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
                    Security · Create PIN
                  </p>
                  <h1 className={`relative mt-2 text-lg font-bold tracking-tight sm:text-xl ${dark ? "text-white" : "text-slate-900"}`}>
                    Create your PIN
                  </h1>
                  <div
                    className={`relative mx-auto mt-4 h-0.5 max-w-[7rem] rounded-full ${dark ? "bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" : "bg-gradient-to-r from-transparent via-violet-500/35 to-transparent"}`}
                    aria-hidden
                  />
                </div>

                <div className="min-w-0 w-full space-y-5 text-left">
                  <div>
                    <label htmlFor="create-pin-enter" className={labelCls(dark)}>
                      Enter your PIN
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
                          id="create-pin-enter"
                          type="password"
                          inputMode="numeric"
                          name="newPin"
                          autoComplete="new-password"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                          placeholder="Enter PIN"
                          disabled={loading}
                          className={inputClass}
                        />
                      </div>
                    </FieldShell>
                  </div>

                  <div>
                    <label htmlFor="create-pin-confirm" className={labelCls(dark)}>
                      Confirm your PIN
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
                          id="create-pin-confirm"
                          type="password"
                          inputMode="numeric"
                          name="confirmPin"
                          autoComplete="new-password"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 8))}
                          placeholder="Confirm PIN"
                          disabled={loading}
                          className={inputClass}
                        />
                      </div>
                    </FieldShell>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  aria-label={loading ? "Saving PIN" : "Submit new PIN"}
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

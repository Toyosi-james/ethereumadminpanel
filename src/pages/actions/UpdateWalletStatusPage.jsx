import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, Check, CheckCircle2, ChevronDown, KeyRound, Loader2, Wallet } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import {
  fetchUpdateWalletStatus,
  getWalletStatusUpdateErrorMessage,
  normalizeWalletStatusUpdateResponse,
} from "../../api/walletStatusUpdate";
import { withdrawalFieldBase as fieldBase, withdrawalFormCard as formCard } from "./withdrawalFormUi";

const TOAST_MS = 3200;

function labelCls(dark) {
  return `mb-2 block text-left text-[10px] font-semibold uppercase tracking-wide sm:text-xs ${
    dark ? "text-gray-400" : "text-gray-600"
  }`;
}

function FieldShell({ dark, children }) {
  return (
    <div
      className={`rounded-xl border-2 p-0.5 transition focus-within:ring-2 sm:p-1 ${
        dark
          ? "border-white/12 bg-[#12121c]/80 focus-within:border-violet-400/35 focus-within:ring-violet-500/25"
          : "border-slate-500/90 bg-slate-200/90 shadow-inner shadow-slate-400/25 focus-within:border-violet-600 focus-within:ring-violet-500/30"
      }`}
    >
      {children}
    </div>
  );
}

function OceanMotionBackdrop({ dark }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(timeMs) {
      const t = timeMs * 0.00022;
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      const base = ctx.createLinearGradient(0, 0, 0, h);
      if (dark) {
        base.addColorStop(0, "rgba(34, 211, 238, 0.035)");
        base.addColorStop(0.45, "rgba(124, 58, 237, 0.045)");
        base.addColorStop(1, "rgba(15, 23, 42, 0.08)");
      } else {
        base.addColorStop(0, "rgba(56, 189, 248, 0.04)");
        base.addColorStop(0.45, "rgba(139, 92, 246, 0.045)");
        base.addColorStop(1, "rgba(148, 163, 184, 0.055)");
      }
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.34,
        amplitude: h * 0.03,
        wavelength: w * 0.62,
        speed: 0.62,
        phase: t,
        fill: dark ? "rgba(99, 102, 241, 0.08)" : "rgba(99, 102, 241, 0.06)",
        stroke: dark ? "rgba(196, 181, 253, 0.2)" : "rgba(109, 40, 217, 0.16)",
      });

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.56,
        amplitude: h * 0.045,
        wavelength: w * 0.88,
        speed: 0.48,
        phase: t + 1.9,
        fill: dark ? "rgba(34, 211, 238, 0.065)" : "rgba(56, 189, 248, 0.055)",
        stroke: dark ? "rgba(125, 211, 252, 0.22)" : "rgba(8, 145, 178, 0.14)",
      });

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.78,
        amplitude: h * 0.055,
        wavelength: w * 1.05,
        speed: 0.37,
        phase: t + 3.4,
        fill: dark ? "rgba(14, 165, 233, 0.06)" : "rgba(14, 165, 233, 0.05)",
        stroke: dark ? "rgba(56, 189, 248, 0.15)" : "rgba(2, 132, 199, 0.12)",
      });
    }

    function tick(now) {
      if (!running) return;
      draw(now);
      rafId = requestAnimationFrame(tick);
    }

    resize();
    draw(0);

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [dark]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full opacity-75 blur-[1.5px]" />
      <div
        className={`absolute inset-0 ${
          dark
            ? "bg-[radial-gradient(ellipse_at_30%_15%,rgba(34,211,238,0.06),transparent_48%),radial-gradient(ellipse_at_70%_35%,rgba(124,58,237,0.08),transparent_52%)]"
            : "bg-[radial-gradient(ellipse_at_30%_15%,rgba(56,189,248,0.06),transparent_48%),radial-gradient(ellipse_at_70%_35%,rgba(139,92,246,0.06),transparent_52%)]"
        }`}
      />
    </div>
  );
}

function drawWaveLayer(ctx, { w, h, yBase, amplitude, wavelength, speed, phase, fill, stroke }) {
  ctx.beginPath();
  ctx.moveTo(0, yBase);
  for (let x = 0; x <= w; x += 8) {
    const y = yBase + Math.sin((x / wavelength) * Math.PI * 2 + phase * speed) * amplitude;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.beginPath();
  for (let x = 0; x <= w; x += 8) {
    const y = yBase + Math.sin((x / wavelength) * Math.PI * 2 + phase * speed) * amplitude;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

const BOOL_OPTIONS = [
  { value: "true", label: "True" },
  { value: "false", label: "False" },
];

/** Custom dropdown (not `<select>`) so the menu matches vault styling. */
function BooleanDropdown({ id, label, value, onChange, dark, disabled }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const listUid = useId();
  const labelId = `${id}-label`;
  const listId = `${listUid}-list`;
  const selected = BOOL_OPTIONS.find((o) => o.value === value) ?? BOOL_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function onDocMouseDown(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const panelCls = dark
    ? "border border-white/[0.1] bg-[#0a0a14]/98 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.85)] ring-1 ring-violet-500/[0.12] backdrop-blur-xl"
    : "border border-slate-400/40 bg-gradient-to-b from-slate-100/98 via-slate-50/98 to-violet-50/45 shadow-[0_24px_52px_-22px_rgba(15,23,42,0.22)] ring-1 ring-violet-300/25 backdrop-blur-md";

  const triggerInner = dark
    ? "bg-[#0c0c14]/95 text-white ring-1 ring-white/[0.04]"
    : "bg-gradient-to-r from-slate-100/95 to-violet-50/30 text-slate-900 ring-1 ring-slate-300/35";

  return (
    <div ref={wrapRef} className="relative w-full text-left">
      <div id={labelId} className={labelCls(dark)}>
        {label}
      </div>
      <FieldShell dark={dark}>
        <button
          type="button"
          id={id}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={labelId}
          disabled={disabled}
          onClick={() => !disabled && setOpen((o) => !o)}
          className={`flex w-full min-h-[3rem] items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-violet-500/40 disabled:cursor-not-allowed disabled:opacity-55 sm:min-h-[3.125rem] sm:px-3.5 sm:py-3 ${triggerInner}`}
        >
          <span className="min-w-0 text-sm font-semibold tracking-tight">{selected.label}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 opacity-80 transition duration-200 sm:h-[1.125rem] sm:w-[1.125rem] ${dark ? "text-violet-300" : "text-violet-700"} ${open ? "-rotate-180" : ""}`}
            strokeWidth={2.25}
            aria-hidden
          />
        </button>
      </FieldShell>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className={`absolute left-0 right-0 z-[60] mt-1.5 divide-y overflow-hidden rounded-xl py-0.5 ${panelCls} ${dark ? "divide-white/[0.08]" : "divide-slate-300/45"}`}
        >
          {BOOL_OPTIONS.map((opt) => {
            const on = opt.value === value;
            return (
              <li key={opt.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition sm:px-4 sm:py-3 ${
                    on
                      ? dark
                        ? "bg-violet-500/[0.14]"
                        : "bg-violet-200/35"
                      : dark
                        ? "hover:bg-white/[0.05]"
                        : "hover:bg-slate-200/55"
                  }`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span
                    className={`text-sm font-semibold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}
                  >
                    {opt.label}
                  </span>
                  <span className="flex w-5 shrink-0 justify-center" aria-hidden>
                    {on ? (
                      <Check className="h-4 w-4 text-violet-500 dark:text-violet-300" strokeWidth={2.5} />
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * Admin form to set wallet active / locked flags.
 * Route: `/action/update-wallet-status` (registered before the generic `/action/:actionId` route).
 * Backend: `POST` JSON `{ walletId, isActive, isLocked }` — path from `VITE_WALLET_STATUS_UPDATE_PATH`.
 */
export default function UpdateWalletStatusPage() {
  const { dark } = useTheme();
  const [walletId, setWalletId] = useState("");
  const [isActive, setIsActive] = useState("true");
  const [isLocked, setIsLocked] = useState("false");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successToast, setSuccessToast] = useState(false);
  const [toastEntered, setToastEntered] = useState(false);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!successToast) {
      setToastEntered(false);
      return;
    }
    const id = requestAnimationFrame(() => setToastEntered(true));
    return () => cancelAnimationFrame(id);
  }, [successToast]);

  function triggerSuccessToast() {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setSuccessToast(true);
    toastTimerRef.current = setTimeout(() => {
      setSuccessToast(false);
      toastTimerRef.current = null;
    }, TOAST_MS);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const raw = await fetchUpdateWalletStatus({
        walletId,
        isActive: isActive === "true",
        isLocked: isLocked === "true",
      });
      const normalized = normalizeWalletStatusUpdateResponse(raw);
      if (!normalized) {
        setErrorMessage("Unexpected response from the server. Adjust normalizeWalletStatusUpdateResponse in src/api/walletStatusUpdate.js.");
        return;
      }
      triggerSuccessToast();
    } catch (err) {
      setErrorMessage(getWalletStatusUpdateErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <StandaloneActionLayout
      footer={<ConsoleFooter />}
      mainMaxClass="w-full max-w-none"
      mainFill
      denseMain
      headerBackTo="/dashboard"
      headerBackLabel="Operational overview"
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col">
        <OceanMotionBackdrop dark={dark} />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-0 py-10 sm:py-14">
          <div className="w-full max-w-md text-center">
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              aria-busy={isSubmitting}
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
                  <div
                    className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-violet-600/18 blur-3xl"
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-cyan-500/10 blur-3xl"
                    aria-hidden
                  />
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
                  Treasury · Wallet controls
                </p>
                <h1 className={`relative mt-2 text-lg font-bold tracking-tight sm:text-xl ${dark ? "text-white" : "text-slate-900"}`}>
                  Update wallet status
                </h1>
                <div
                  className={`relative mx-auto mt-4 h-0.5 max-w-[7rem] rounded-full ${dark ? "bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" : "bg-gradient-to-r from-transparent via-violet-500/35 to-transparent"}`}
                  aria-hidden
                />
              </div>

              {errorMessage ? (
                <div
                  role="alert"
                  className={`mb-4 flex gap-2 rounded-lg border px-2.5 py-2 text-left text-xs sm:text-sm ${
                    dark ? "border-rose-400/30 bg-rose-500/10 text-rose-100" : "border-rose-300 bg-rose-50 text-rose-950"
                  }`}
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4" aria-hidden />
                  <span className="min-w-0 leading-snug">{errorMessage}</span>
                </div>
              ) : null}

              <div className="min-w-0 w-full space-y-5 text-left">
                <div>
                  <label htmlFor="update-wallet-status-id" className={labelCls(dark)}>
                    Wallet ID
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
                        id="update-wallet-status-id"
                        name="walletId"
                        type="text"
                        value={walletId}
                        onChange={(e) => setWalletId(e.target.value)}
                        placeholder="Enter wallet ID"
                        required
                        spellCheck={false}
                        disabled={isSubmitting}
                        className={`${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 font-mono text-[13px] tracking-tight focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`}
                        autoComplete="off"
                      />
                    </div>
                  </FieldShell>
                </div>

                <BooleanDropdown
                  id="update-wallet-is-active"
                  label="Is active"
                  value={isActive}
                  onChange={setIsActive}
                  dark={dark}
                  disabled={isSubmitting}
                />

                <BooleanDropdown
                  id="update-wallet-is-locked"
                  label="Is locked"
                  value={isLocked}
                  onChange={setIsLocked}
                  dark={dark}
                  disabled={isSubmitting}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-label={isSubmitting ? "Processing" : "Submit wallet status update"}
                className="mt-8 flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#22d3ee] py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgba(109,40,217,0.55)] ring-1 ring-white/15 transition enabled:hover:brightness-110 enabled:hover:shadow-[0_18px_44px_-14px_rgba(109,40,217,0.5)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-12 sm:py-3"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden />
                    <span>Processing…</span>
                  </>
                ) : (
                  <>
                    <Wallet className="h-5 w-5 shrink-0 opacity-95" aria-hidden />
                    <span>Submit</span>
                  </>
                )}
              </button>

              {import.meta.env.DEV ? (
                <p className="mt-5 text-center">
                  <button
                    type="button"
                    aria-label="Preview the success confirmation notice"
                    className={`text-[11px] font-medium underline decoration-dotted underline-offset-[3px] transition hover:decoration-solid ${dark ? "text-violet-300/90 hover:text-violet-200" : "text-violet-700/90 hover:text-violet-900"}`}
                    onClick={() => triggerSuccessToast()}
                  >
                    Preview confirmation notice
                  </button>
                </p>
              ) : null}
              </div>
            </form>
          </div>
        </div>

        {successToast ? (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-none fixed right-3 top-[5.25rem] z-[100] w-[min(calc(100vw-1.5rem),19.5rem)] transform-gpu transition-[transform,opacity] duration-300 ease-out will-change-transform sm:right-5 sm:top-28 lg:right-8 ${toastEntered ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`}
          >
            <div
              className={`pointer-events-auto antialiased rounded-xl border border-l-4 px-4 py-3.5 shadow-lg sm:px-4 sm:py-4 ${
                dark
                  ? "border-white/[0.12] border-l-emerald-400 bg-[#0f1714] text-white shadow-black/50"
                  : "border-slate-300/90 border-l-emerald-600 bg-emerald-50 text-slate-900 shadow-slate-900/8"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white" aria-hidden>
                  <CheckCircle2 className="h-[1.15rem] w-[1.15rem]" strokeWidth={2.5} />
                </span>
                <div className="min-w-0 text-left">
                  <p className={`text-[0.8125rem] font-semibold leading-tight tracking-tight sm:text-sm ${dark ? "text-white" : "text-slate-900"}`}>
                    Updated successfully
                  </p>
                  <p className={`mt-0.5 text-xs font-medium leading-snug ${dark ? "text-emerald-200" : "text-emerald-900"}`}>
                    Wallet status was saved.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </StandaloneActionLayout>
  );
}

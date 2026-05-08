import { AlertCircle, CheckCircle2, Mail } from "lucide-react";

/**
 * Fixed notice matching treasury success toasts (Update wallet status, fee deduction, etc.).
 * @param {'info' | 'success' | 'error'} variant
 */
export default function SettingsFlowToast({ dark, open, entered, variant, title, subtitle }) {
  if (!open) return null;

  const shell =
    variant === "success"
      ? dark
        ? "border-white/[0.12] border-l-emerald-400 bg-[#0f1714] text-white shadow-black/50"
        : "border-slate-300/90 border-l-emerald-600 bg-emerald-50 text-slate-900 shadow-slate-900/8"
      : variant === "info"
        ? dark
          ? "border-white/[0.12] border-l-violet-400 bg-[#12101c] text-white shadow-black/50"
          : "border-slate-300/90 border-l-violet-600 bg-violet-50 text-slate-900 shadow-slate-900/8"
        : dark
          ? "border-white/[0.12] border-l-rose-400 bg-[#1a1012] text-white shadow-black/50"
          : "border-rose-300/90 border-l-rose-600 bg-rose-50 text-rose-950 shadow-slate-900/8";

  const iconWrap =
    variant === "success" ? "bg-emerald-600" : variant === "info" ? "bg-violet-600" : "bg-rose-600";

  const Icon = variant === "success" ? CheckCircle2 : variant === "info" ? Mail : AlertCircle;

  const subtitleTone =
    variant === "success"
      ? dark
        ? "text-emerald-200"
        : "text-emerald-900"
      : variant === "info"
        ? dark
          ? "text-violet-200"
          : "text-violet-900"
        : dark
          ? "text-rose-200"
          : "text-rose-900";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed right-3 top-[5.25rem] z-[100] w-[min(calc(100vw-1.5rem),19.5rem)] transform-gpu transition-[transform,opacity] duration-300 ease-out will-change-transform sm:right-5 sm:top-28 lg:right-8 ${entered ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`}
    >
      <div className={`pointer-events-auto antialiased rounded-xl border border-l-4 px-4 py-3.5 shadow-lg sm:px-4 sm:py-4 ${shell}`}>
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${iconWrap}`} aria-hidden>
            <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 text-left">
            <p className={`text-[0.8125rem] font-semibold leading-tight tracking-tight sm:text-sm ${dark ? "text-white" : variant === "error" ? "text-rose-950" : "text-slate-900"}`}>
              {title}
            </p>
            {subtitle ? (
              <p className={`mt-0.5 text-xs font-medium leading-snug ${subtitleTone}`}>{subtitle}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

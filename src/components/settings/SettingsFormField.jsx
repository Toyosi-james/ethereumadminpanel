/** Matches FieldShell + labels used on treasury quick-action forms (e.g. Update wallet status). */
export function labelCls(dark) {
  return `mb-2 block text-left text-[10px] font-semibold uppercase tracking-wide sm:text-xs ${
    dark ? "text-gray-400" : "text-gray-600"
  }`;
}

export function FieldShell({ dark, children }) {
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

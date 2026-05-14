/**
 * Shared compact form chrome for native ETH + ERC-20 withdrawal pages (less vertical scroll).
 * Pure styling helpers — submit payloads are built in page components and posted through `src/api/ethWithdrawal.js` / `erc20Withdrawal.js`.
 */

export function withdrawalFieldBase(dark) {
  return `w-full min-h-[2.875rem] rounded-xl border py-3 px-3.5 text-sm outline-none transition sm:min-h-[3.125rem] sm:py-3.5 sm:px-4 ${
    dark
      ? "bg-[#0f0f1a]/60 border-white/10 text-white placeholder:text-gray-500"
      : "border-black/10 bg-white text-[#1f2937] placeholder:text-gray-500 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20"
  }`;
}

export function withdrawalLabelClass(dark) {
  return `mb-1 flex items-center gap-1.5 text-left text-[10px] font-semibold uppercase tracking-wide sm:text-xs ${
    dark ? "text-gray-400" : "text-gray-600"
  }`;
}

export function withdrawalFormCard(dark) {
  return `relative mt-5 w-full min-w-0 max-w-[min(440px,calc(100vw-1.25rem))] rounded-2xl border p-5 transition sm:mt-6 sm:max-w-[min(440px,calc(100vw-2rem))] sm:p-6 md:mt-8 md:p-7 ${
    dark
      ? "border-white/10 bg-[#0b0b12]/70 text-white"
      : "border-black/10 bg-white/70 text-[#1f2937] shadow-[0_10px_40px_rgba(0,0,0,0.08)] backdrop-blur-xl"
  }`;
}

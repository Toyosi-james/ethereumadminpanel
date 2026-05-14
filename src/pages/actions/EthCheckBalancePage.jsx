import { useEffect, useState } from "react";
import { AlertCircle, Loader2, MapPin, Wallet } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import { OPERATIONAL_MARQUEE_SCOPES } from "../../api/operationalMarquee";
import {
  fetchEthWalletBalance,
  getEthBalanceErrorMessage,
  MOCK_ETH_BALANCE_RESPONSE,
  normalizeEthBalanceResponse,
  shouldShowCustodySummaryPreview,
} from "../../api/ethBalance";
import { withdrawalFieldBase as fieldBase, withdrawalFormCard as formCard } from "./withdrawalFormUi";

function ResultRow({ label, value, dark }) {
  const display = value?.trim() ? value : "—";
  const shell = dark
    ? "border-white/[0.08] bg-[linear-gradient(135deg,rgba(255,255,255,0.06)_0%,transparent_55%)] shadow-none"
    : "border-slate-400/85 bg-white bg-gradient-to-br from-violet-50 to-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)]";
  const accent = dark
    ? "from-violet-500 via-fuchsia-500 to-cyan-400 opacity-90 shadow-[0_0_14px_rgba(167,139,250,0.35)]"
    : "from-violet-600 via-fuchsia-600 to-cyan-600 opacity-95 shadow-[0_0_14px_rgba(109,40,217,0.5)]";
  const labelCls = dark ? "text-gray-400" : "text-slate-700";
  const valueCls = dark ? "font-normal text-white" : "font-medium text-slate-950";
  return (
    <div className="group relative z-[1] overflow-hidden rounded-xl pl-4">
      <span
        className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b ${accent}`}
        aria-hidden
      />
      <div className={`rounded-xl border py-3 pl-4 pr-3.5 sm:py-3.5 sm:pl-5 sm:pr-4 ${shell}`}>
        <p className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${labelCls}`}>{label}</p>
        <p
          className={`mt-1.5 font-mono text-[13px] leading-snug tracking-tight break-all sm:text-sm ${valueCls}`}
          title={display !== "—" ? display : undefined}
        >
          {display}
        </p>
      </div>
    </div>
  );
}

/**
 * Native ETH balance lookup: wallet form centered in the main column; overview is a fixed right rail on large screens.
 * Route: `/action/check-balance/eth`.
 * Backend: `POST` JSON `{ walletAddress }` — path from `VITE_ETH_WALLET_BALANCE_PATH` (default `/admin/wallets/eth/balance`).
 */
export default function EthCheckBalancePage() {
  const { dark } = useTheme();
  const [walletAddressInput, setWalletAddressInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setErrorMessage(null);
    setResult(null);
  }, [walletAddressInput]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const raw = await fetchEthWalletBalance({ walletAddress: walletAddressInput });
      const normalized = normalizeEthBalanceResponse(raw);
      if (!normalized) {
        setResult(null);
        setErrorMessage(
          "Unexpected response from the server. Adjust normalizeEthBalanceResponse in src/api/ethBalance.js to match your API.",
        );
        return;
      }
      setResult({
        walletId: normalized.walletId,
        walletAddress: normalized.walletAddress || walletAddressInput.trim(),
        balance: normalized.balance,
      });
    } catch (err) {
      setResult(null);
      setErrorMessage(getEthBalanceErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  /** Real API result, or dev preview sample matching backend shape (see `shouldShowCustodySummaryPreview`). */
  const custodySummaryPreviewOn = shouldShowCustodySummaryPreview();
  const custodySummaryDisplay =
    result ??
    (custodySummaryPreviewOn && !isSubmitting
      ? {
          walletId: MOCK_ETH_BALANCE_RESPONSE.walletId,
          walletAddress: MOCK_ETH_BALANCE_RESPONSE.walletAddress,
          balance: MOCK_ETH_BALANCE_RESPONSE.balance,
        }
      : null);
  const custodySummaryIsSample = custodySummaryPreviewOn && !result && custodySummaryDisplay;

  const overviewCardInner = (
    <div
      className={`relative flex min-h-[240px] flex-col overflow-hidden rounded-3xl duration-500 sm:min-h-[260px] ${
        dark
          ? "border border-white/[0.12] bg-[#080812]/90 text-white shadow-[0_28px_90px_-28px_rgba(91,33,182,0.65),0_12px_40px_-24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]"
          : "border-2 border-slate-400/90 bg-white text-slate-900 shadow-[0_22px_56px_-22px_rgba(91,33,182,0.28),0_14px_40px_-20px_rgba(15,23,42,0.14)] ring-2 ring-violet-300/40"
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 z-0 ${
          dark
            ? "opacity-[0.65] bg-[radial-gradient(120%_90%_at_10%_-10%,rgba(139,92,246,0.35),transparent_52%),radial-gradient(90%_70%_at_100%_100%,rgba(34,211,238,0.12),transparent_55%),linear-gradient(165deg,rgba(139,92,246,0.08)_0%,transparent_42%,rgba(34,211,238,0.06)_100%)]"
            : "opacity-40 bg-[radial-gradient(110%_85%_at_5%_0%,rgba(124,58,237,0.16),transparent_46%),radial-gradient(85%_65%_at_100%_100%,rgba(14,165,233,0.11),transparent_48%),linear-gradient(165deg,#ffffff_0%,#f5f3ff_38%,#ecfeff_100%)]"
        }`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute -right-16 top-1/2 z-0 h-52 w-52 -translate-y-1/2 rounded-full bg-gradient-to-br blur-3xl ${
          dark ? "from-violet-400/20 to-cyan-400/10" : "from-violet-500/25 to-cyan-400/15"
        }`}
        aria-hidden
      />

      <div className="relative z-[1] flex items-center gap-4 px-5 py-5 sm:gap-5 sm:px-6 sm:py-6">
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 opacity-85 blur-[10px] dark:opacity-70" aria-hidden />
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-violet-500 to-cyan-500 text-white shadow-[0_12px_28px_-8px_rgba(109,40,217,0.55)] sm:h-[3.25rem] sm:w-[3.25rem]">
            <Wallet className="h-6 w-6 sm:h-[1.35rem] sm:w-[1.35rem]" strokeWidth={1.85} aria-hidden />
          </div>
        </div>
        <h2
          className={`min-w-0 flex-1 text-left text-lg font-bold tracking-tight sm:text-xl ${
            dark
              ? "bg-gradient-to-r from-white via-violet-100 to-cyan-100 bg-clip-text text-transparent"
              : "text-slate-900"
          }`}
        >
          Wallet overview
        </h2>
      </div>

      <div className="relative z-[1] flex flex-1 flex-col gap-3 px-5 py-5 sm:gap-3.5 sm:px-6 sm:py-6">
        {isSubmitting ? (
          <div className="flex flex-1 flex-col items-center justify-center py-14" aria-live="polite" aria-busy="true">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <span className={`absolute inset-0 animate-pulse rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-400/30 blur-md`} aria-hidden />
              <Loader2 className={`relative h-9 w-9 animate-spin ${dark ? "text-violet-200" : "text-violet-700"}`} aria-hidden />
            </div>
          </div>
        ) : custodySummaryDisplay ? (
          <div className="flex flex-col gap-3 text-left">
            {custodySummaryIsSample ? (
              <p
                className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${dark ? "text-violet-300/85" : "text-violet-800"}`}
              >
                Sample data · development preview
              </p>
            ) : null}
            <ResultRow label="Wallet ID" value={custodySummaryDisplay.walletId} dark={dark} />
            <ResultRow label="Wallet address" value={custodySummaryDisplay.walletAddress} dark={dark} />
            <ResultRow label="Wallet balance" value={custodySummaryDisplay.balance} dark={dark} />
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-14" aria-label="Awaiting inquiry">
            <div className="flex gap-2 opacity-55 dark:opacity-40" aria-hidden>
              <span className={`h-2 w-2 rounded-full bg-gradient-to-br from-violet-500 to-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.6)] dark:from-violet-400 dark:to-violet-300`} />
              <span className={`h-2 w-2 rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-500 shadow-[0_0_12px_rgba(217,70,239,0.45)]`} />
              <span className={`h-2 w-2 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 shadow-[0_0_12px_rgba(34,211,238,0.45)]`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <StandaloneActionLayout
      footer={<ConsoleFooter />}
      mainMaxClass="w-full max-w-none"
      mainFill
      denseMain
      backdrop="ocean"
      headerBackTo="/action/check-balance"
      headerBackLabel="Check balance"
      marqueeScope={OPERATIONAL_MARQUEE_SCOPES.checkBalanceEth}
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col lg:min-h-[min(520px,calc(100dvh-7rem))]">
        {/* Centered form — full width of main; not shifted by the fixed rail (rail is out of flow). */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-14">
          <div className="w-full max-w-md text-center">
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              aria-busy={isSubmitting}
              className={
                dark
                  ? `${formCard(true)} !mt-0 mx-auto w-full duration-500`
                  : [
                      "relative !mt-0 mx-auto w-full min-w-0 max-w-[min(440px,calc(100vw-1.25rem))] rounded-2xl border-2 border-slate-300/90 bg-white p-6 text-slate-900 shadow-[0_18px_48px_-16px_rgba(15,23,42,0.14)] ring-1 ring-violet-950/[0.07] transition duration-500 sm:max-w-[min(440px,calc(100vw-2rem))] sm:p-7 md:p-7",
                    ].join(" ")
              }
            >
              <div className="mb-6 text-center">
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${dark ? "dash-text-subtle" : "text-slate-600"}`}
                >
                  Treasury · Ethereum mainnet
                </p>
                <h2 className={`mt-2 text-lg font-bold tracking-tight sm:text-xl ${dark ? "text-white" : "text-slate-900"}`}>
                  Native ETH balance inquiry
                </h2>
              </div>

              {errorMessage ? (
                <div
                  role="alert"
                  className={`mb-3 flex gap-2 rounded-lg border px-2.5 py-2 text-left text-xs sm:text-sm ${
                    dark ? "border-rose-400/30 bg-rose-500/10 text-rose-100" : "border-rose-300 bg-rose-50 text-rose-950"
                  }`}
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4" aria-hidden />
                  <span className="min-w-0 leading-snug">{errorMessage}</span>
                </div>
              ) : null}

              <div className="min-w-0 w-full">
                <label htmlFor="eth-balance-wallet-address" className="sr-only">
                  Enter wallet address
                </label>
                <div
                  className={`rounded-xl border-2 p-0.5 transition focus-within:ring-2 sm:p-1 ${
                    dark
                      ? "border-white/12 bg-[#12121c]/80 focus-within:border-violet-400/35 focus-within:ring-violet-500/25"
                      : "border-slate-500/90 bg-slate-100 shadow-inner shadow-slate-300/60 focus-within:border-violet-600 focus-within:ring-violet-500/30"
                  }`}
                >
                  <div className={`flex items-stretch rounded-[10px] ${dark ? "bg-[#0c0c14]/90" : "bg-white"}`}>
                    <span
                      className={`flex shrink-0 items-center border-r px-3 py-3 sm:px-3.5 ${
                        dark ? "border-white/[0.08] text-violet-300/90" : "border-slate-400 bg-slate-100 text-violet-800"
                      }`}
                      aria-hidden
                    >
                      <MapPin className="h-4 w-4 opacity-95 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} aria-hidden />
                    </span>
                    <input
                      id="eth-balance-wallet-address"
                      name="walletAddress"
                      type="text"
                      value={walletAddressInput}
                      onChange={(e) => setWalletAddressInput(e.target.value)}
                      placeholder="Enter wallet address"
                      required
                      spellCheck={false}
                      disabled={isSubmitting}
                      className={`${fieldBase(dark)} min-h-[3rem] flex-1 rounded-none rounded-r-[10px] border-0 bg-transparent py-3 pl-3 pr-3 font-mono text-[13px] tracking-tight focus:ring-0 sm:min-h-[3.125rem] sm:pl-3.5 sm:pr-4 sm:text-sm dark:placeholder:opacity-45 ${dark ? "" : "!text-slate-900 placeholder:!text-slate-600 placeholder:!opacity-100"}`}
                      autoComplete="off"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-label={isSubmitting ? "Processing" : "Submit balance inquiry"}
                className="mt-6 flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#22d3ee] py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgba(109,40,217,0.55)] transition enabled:hover:brightness-110 enabled:hover:shadow-[0_18px_44px_-14px_rgba(109,40,217,0.5)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-12 sm:py-3"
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
            </form>
          </div>
        </div>

        {/* In flow on small screens; fixed to viewport right from lg up (does not shift centered form). */}
        <aside
          aria-label="Wallet overview"
          className={`pointer-events-auto relative z-[35] mx-auto mt-8 w-full max-w-md px-4 pb-10 lg:fixed lg:right-0 lg:top-24 lg:mx-0 lg:mt-0 lg:max-h-[calc(100dvh-6rem)] lg:w-[min(400px,calc(100vw-1rem))] lg:overflow-y-auto lg:px-4 lg:py-6 lg:pb-8 ${
            dark
              ? "lg:bg-[color-mix(in_srgb,var(--dash-surface-2)_94%,transparent)] lg:shadow-[-12px_0_40px_-28px_rgba(0,0,0,0.45)] lg:backdrop-blur-xl"
              : "lg:bg-[linear-gradient(to_left,#ffffff_0%,#f8fafc_100%)] lg:shadow-[-10px_0_36px_-20px_rgba(15,23,42,0.14)] lg:backdrop-blur-md"
          }`}
        >
          <div className="lg:sticky lg:top-0">{overviewCardInner}</div>
        </aside>
      </div>
    </StandaloneActionLayout>
  );
}

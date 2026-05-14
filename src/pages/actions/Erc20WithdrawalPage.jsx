import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CircleDollarSign,
  Coins,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Loader2,
  MapPin,
  UserRound,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import { OPERATIONAL_MARQUEE_SCOPES } from "../../api/operationalMarquee";
import Erc20NetworkSelect from "../../components/Erc20NetworkSelect";
import { getWithdrawalErrorMessage } from "../../api/ethWithdrawal";
import { submitErc20Withdrawal } from "../../api/erc20Withdrawal";
import {
  HARDCODED_ERC20_NETWORK_FALLBACK,
  mapErc20NetworksFromBackend,
} from "../../config/erc20WithdrawalNetworks";
import {
  withdrawalFieldBase as fieldBase,
  withdrawalFormCard as formCard,
  withdrawalLabelClass as labelClass,
} from "./withdrawalFormUi";

function formatSuccessResponse(data) {
  if (data != null && typeof data === "object") {
    if (typeof data.message === "string" && data.message.trim()) return data.message.trim();
    if (typeof data.txHash === "string" && data.txHash.trim()) {
      return `Submitted. Transaction hash: ${data.txHash.trim()}`;
    }
    if (typeof data.transactionId === "string" && data.transactionId.trim()) {
      return `Withdrawal queued. Reference: ${data.transactionId.trim()}`;
    }
    if (typeof data.id === "string" && data.id.trim()) {
      return `Withdrawal queued. Reference: ${data.id.trim()}`;
    }
  }
  return "Withdrawal submitted.";
}

/**
 * ERC-20 withdrawal — same split hero + form shell as native ETH. Route: `/action/admin-withdrawal/erc20`.
 *
 * Networks: UI options always come from {@link mapErc20NetworksFromBackend}. Pass the backend JSON into
 * `erc20NetworksFromBackendPayload` (see `setErc20NetworksFromBackendPayload` below). Until then, the mapper
 * falls back to {@link HARDCODED_ERC20_NETWORK_FALLBACK}.
 */
export default function Erc20WithdrawalPage() {
  const { dark } = useTheme();
  const [customerId, setCustomerId] = useState("");
  /**
   * Raw JSON from the networks list endpoint (e.g. `{ networks: [...] }` or `[...]`).
   * `null` = not loaded → mapper uses hardcoded fallback.
   */
  const [erc20NetworksFromBackendPayload, setErc20NetworksFromBackendPayload] = useState(null);
  const [networkId, setNetworkId] = useState(HARDCODED_ERC20_NETWORK_FALLBACK[0]?.id ?? "");
  const [withdrawalAddress, setWithdrawalAddress] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [adminPincode, setAdminPincode] = useState("");
  const [showAdminPincode, setShowAdminPincode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const networkOptions = useMemo(
    () => mapErc20NetworksFromBackend(erc20NetworksFromBackendPayload),
    [erc20NetworksFromBackendPayload],
  );

  useEffect(() => {
    // Backend: fetch networks then call setErc20NetworksFromBackendPayload(responseBody).
  }, [setErc20NetworksFromBackendPayload]);

  useEffect(() => {
    if (networkOptions.length === 0) return;
    if (!networkOptions.some((n) => n.id === networkId)) {
      setNetworkId(networkOptions[0].id);
    }
  }, [networkOptions, networkId]);

  const amountSuffix =
    networkOptions.find((n) => n.id === networkId)?.defaultTokenSymbol?.trim() || "TOKEN";

  useEffect(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [customerId, networkId, withdrawalAddress, withdrawalAmount, adminPincode]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);
    try {
      const data = await submitErc20Withdrawal({
        customerId,
        erc20NetworkId: networkId,
        withdrawalAddress,
        withdrawalAmount,
        adminPincode,
      });
      setSuccessMessage(formatSuccessResponse(data));
      setAdminPincode("");
      setShowAdminPincode(false);
    } catch (err) {
      setErrorMessage(getWithdrawalErrorMessage(err));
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
      backdrop="mesh"
      headerBackTo="/action/admin-withdrawal"
      headerBackLabel="Admin withdrawal"
      marqueeScope={OPERATIONAL_MARQUEE_SCOPES.withdrawalErc20}
    >
      <div className="-mx-4 flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden sm:-mx-6 md:-mx-10">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
          <div className="relative hidden min-h-0 min-w-0 items-center justify-center overflow-hidden lg:flex lg:w-1/2 lg:flex-1">
            <div className={`z-10 max-w-md px-8 text-center sm:px-10 ${dark ? "text-white" : "text-gray-700"}`}>
              <div className="mb-4 flex justify-center sm:mb-5">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border bg-gradient-to-br p-0.5 sm:h-16 sm:w-16 ${
                    dark
                      ? "border-white/15 from-violet-500/40 to-cyan-500/30 shadow-[0_0_40px_rgba(139,92,246,0.25)]"
                      : "border-black/10 from-violet-600/30 to-cyan-500/25 shadow-md"
                  }`}
                >
                  <div
                    className={`flex h-full w-full items-center justify-center rounded-[0.9rem] ${
                      dark ? "bg-[#0b0b12]/80" : "bg-white/90"
                    }`}
                  >
                    <Coins className={`h-7 w-7 sm:h-8 sm:w-8 ${dark ? "text-violet-300" : "text-violet-600"}`} strokeWidth={1.75} aria-hidden />
                  </div>
                </div>
              </div>
              <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.28em] ${dark ? "text-gray-400" : "text-gray-500"}`}>
                ERC-20
              </p>
              <h1
                className={`text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(168,85,247,0.25)] sm:text-4xl ${
                  dark ? "from-purple-300 via-white to-cyan-300" : "from-purple-500 via-gray-800 to-blue-400"
                }`}
              >
                ERC-20 withdrawal
              </h1>
              <p className={`mt-2 text-xs leading-relaxed sm:mt-3 sm:text-sm ${dark ? "text-gray-400" : "text-gray-600"}`}>
                Send ERC-20 tokens from custody. Pick the network, verify the wallet, and release with institutional controls.
              </p>
              <p className={`mt-3 font-mono text-[10px] tracking-widest sm:mt-4 sm:text-xs ${dark ? "text-gray-500" : "text-gray-500"}`}>
                <span className={dark ? "text-cyan-300/90" : "text-violet-600"}>◈</span> token session
              </p>
            </div>
          </div>

          <div className="relative flex w-full min-h-0 min-w-0 flex-1 flex-col lg:w-1/2">
            <div className="flex w-full min-w-0 max-w-full flex-1 flex-col items-center justify-start px-3 pb-4 pt-2 sm:px-6 sm:pb-5 sm:pt-2 md:px-8 md:pt-2">
              <form
                onSubmit={handleSubmit}
                autoComplete="off"
                aria-busy={isSubmitting}
                className={`${formCard(dark)} duration-500`}
              >
                <h2 className={`mb-0.5 text-center text-xl font-bold tracking-tight sm:text-2xl ${dark ? "text-white" : "text-[#1f2937]"}`}>
                  Withdrawal request
                </h2>
                <p className={`mb-3 text-center text-xs sm:mb-4 sm:text-sm ${dark ? "text-gray-400" : "text-gray-600"}`}>
                  ERC-20 · Network + token controls
                </p>

                {errorMessage ? (
                  <div
                    role="alert"
                    className={`mb-2 flex gap-2 rounded-lg border px-2.5 py-2 text-xs sm:text-sm ${
                      dark ? "border-rose-400/30 bg-rose-500/10 text-rose-100" : "border-rose-200 bg-rose-50 text-rose-900"
                    }`}
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4" aria-hidden />
                    <span className="min-w-0 leading-snug">{errorMessage}</span>
                  </div>
                ) : null}

                {successMessage ? (
                  <div
                    aria-live="polite"
                    className={`mb-2 flex gap-2 rounded-lg border px-2.5 py-2 text-xs sm:text-sm ${
                      dark ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-100" : "border-emerald-200 bg-emerald-50 text-emerald-900"
                    }`}
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4" aria-hidden />
                    <span className="min-w-0 leading-snug">{successMessage}</span>
                  </div>
                ) : null}

                <fieldset className="min-w-0 border-0 p-0" disabled={isSubmitting}>
                  <legend className="sr-only">ERC-20 withdrawal fields</legend>

                  <input type="hidden" name="erc20NetworkId" value={networkId} readOnly />

                  <div className="flex flex-col gap-2">
                    <div className="min-w-0">
                      <label htmlFor="erc20-withdrawal-customer-id" className={labelClass(dark)}>
                        <UserRound className="h-3 w-3 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" aria-hidden />
                        Customer Id
                      </label>
                      <input
                        id="erc20-withdrawal-customer-id"
                        name="customerId"
                        type="text"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        placeholder="Customer id"
                        required
                        className={fieldBase(dark)}
                        autoComplete="off"
                      />
                    </div>

                    <div className="min-w-0">
                      <label htmlFor="erc20-withdrawal-amount" className={labelClass(dark)}>
                        <CircleDollarSign className="h-3 w-3 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" aria-hidden />
                        Withdrawal amount
                      </label>
                      <div className="relative">
                        <input
                          id="erc20-withdrawal-amount"
                          name="withdrawalAmount"
                          type="text"
                          inputMode="decimal"
                          value={withdrawalAmount}
                          onChange={(e) => setWithdrawalAmount(e.target.value)}
                          placeholder="0.00"
                          required
                          className={`${fieldBase(dark)} pr-16 font-mono tabular-nums sm:pr-20`}
                          autoComplete="off"
                        />
                        <span
                          className={`pointer-events-none absolute right-3 top-1/2 max-w-[4.5rem] -translate-y-1/2 truncate text-[10px] font-semibold uppercase tracking-wider sm:right-4 sm:max-w-[5.5rem] sm:text-xs ${
                            dark ? "text-gray-500" : "text-gray-400"
                          }`}
                          title={amountSuffix}
                        >
                          {amountSuffix}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label htmlFor="erc20-withdrawal-network" className={labelClass(dark)}>
                        <Globe2 className="h-3 w-3 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" aria-hidden />
                        ERC-20 network type
                      </label>
                      <Erc20NetworkSelect
                        id="erc20-withdrawal-network"
                        options={networkOptions}
                        value={networkId}
                        onChange={setNetworkId}
                        dark={dark}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="min-w-0">
                      <label htmlFor="erc20-withdrawal-address" className={labelClass(dark)}>
                        <MapPin className="h-3 w-3 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" aria-hidden />
                        Withdrawal address
                      </label>
                      <input
                        id="erc20-withdrawal-address"
                        name="withdrawalAddress"
                        type="text"
                        value={withdrawalAddress}
                        onChange={(e) => setWithdrawalAddress(e.target.value)}
                        placeholder="0x… recipient wallet"
                        required
                        spellCheck={false}
                        className={`${fieldBase(dark)} break-all font-mono text-xs sm:break-normal sm:text-sm`}
                        autoComplete="off"
                      />
                    </div>

                    <div className="min-w-0">
                      <label htmlFor="erc20-withdrawal-pin" className={labelClass(dark)}>
                        <KeyRound className="h-3 w-3 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" aria-hidden />
                        Admin pincode
                      </label>
                      <div className="relative">
                        <input
                          id="erc20-withdrawal-pin"
                          name="adminPincode"
                          type={showAdminPincode ? "text" : "password"}
                          value={adminPincode}
                          onChange={(e) => setAdminPincode(e.target.value)}
                          placeholder="••••••••"
                          required
                          className={`${fieldBase(dark)} pr-11 sm:pr-12 ${
                            showAdminPincode ? "" : "tracking-[0.15em] sm:tracking-[0.2em]"
                          }`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPincode((v) => !v)}
                          disabled={isSubmitting}
                          aria-label={showAdminPincode ? "Hide pincode" : "Show pincode"}
                          className={`absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg border transition sm:right-2.5 sm:h-10 sm:w-10 ${
                            dark
                              ? "border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10 disabled:opacity-50"
                              : "border-black/10 bg-gray-50 text-gray-600 hover:border-black/15 hover:bg-gray-100 disabled:opacity-50"
                          }`}
                        >
                          {showAdminPincode ? (
                            <EyeOff className="h-4 w-4 shrink-0 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} aria-hidden />
                          ) : (
                            <Eye className="h-4 w-4 shrink-0 sm:h-[1.125rem] sm:w-[1.125rem]" strokeWidth={2} aria-hidden />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </fieldset>

                <p className={`mb-2 mt-2 text-center text-[10px] leading-snug sm:mb-3 sm:text-xs ${dark ? "text-gray-500" : "text-gray-500"}`}>
                  Verify fields before submit. Submissions are logged for audit.
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#22d3ee] py-2.5 text-sm font-semibold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-12 sm:py-3 sm:text-base"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  ) : (
                    <Coins className="h-5 w-5 opacity-90" aria-hidden />
                  )}
                  {isSubmitting ? "Submitting…" : "Submit withdrawal"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </StandaloneActionLayout>
  );
}

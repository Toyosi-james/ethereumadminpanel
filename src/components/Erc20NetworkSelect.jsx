import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Coins } from "lucide-react";
import { iconCandidatesForNetwork } from "../config/erc20WithdrawalNetworks";

/**
 * @typedef {{ id: string; label: string; subtitle?: string; imageUrl?: string; chainId?: number }} Erc20NetworkSelectOption
 */

/**
 * Rich network picker (crypto-style row + icon). Replace `options` when API data loads.
 *
 * @param {{
 *   id: string;
 *   options: Erc20NetworkSelectOption[];
 *   value: string;
 *   onChange: (id: string) => void;
 *   dark: boolean;
 *   disabled?: boolean;
 *   triggerClassName?: string;
 *   className?: string;
 * }} props
 */
export default function Erc20NetworkSelect({
  id,
  options,
  value,
  onChange,
  dark,
  disabled = false,
  triggerClassName = "",
  className = "relative",
}) {
  const listId = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  const selected = options.length ? options.find((o) => o.id === value) ?? options[0] : null;

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onDocMouseDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        close();
      }
    }
    document.addEventListener("mousedown", onDocMouseDown, true);
    return () => document.removeEventListener("mousedown", onDocMouseDown, true);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const baseTrigger = `flex min-h-[2.75rem] w-full items-center gap-2 rounded-xl border py-2.5 px-3 text-left outline-none transition sm:min-h-[3rem] sm:gap-2.5 sm:py-3 sm:px-3.5 ${
    dark
      ? "border-white/10 bg-[#0f0f1a]/60 text-white hover:border-white/15"
      : "border-black/10 bg-white text-[#1f2937] hover:border-purple-300"
  } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${open ? (dark ? "ring-2 ring-inset ring-violet-500/40" : "ring-2 ring-inset ring-purple-400/30") : ""}`;

  return (
    <div ref={rootRef} className={className}>
      <button
        type="button"
        id={id}
        disabled={disabled || options.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label="ERC-20 network"
        onClick={() => !disabled && options.length > 0 && setOpen((o) => !o)}
        className={`${baseTrigger} ${triggerClassName}`}
      >
        <NetworkAvatar option={selected} dark={dark} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold sm:text-sm">{selected?.label ?? "—"}</span>
          {selected?.subtitle ? (
            <span className={`mt-0.5 block truncate text-[10px] sm:text-xs ${dark ? "text-gray-500" : "text-gray-500"}`}>
              {selected.subtitle}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 opacity-70 transition sm:h-5 sm:w-5 ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
          aria-hidden
        />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Networks"
          className={`absolute left-0 right-0 top-[calc(100%+6px)] z-[100] max-h-[min(22rem,min(70vh,100dvh-12rem))] w-full min-w-0 overflow-auto overscroll-y-contain rounded-xl border p-1 shadow-xl [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full ${
            dark
              ? "border-white/10 bg-[#12121f] text-white [scrollbar-color:rgba(255,255,255,0.22)_transparent] [&::-webkit-scrollbar-thumb]:bg-white/20 hover:[&::-webkit-scrollbar-thumb]:bg-white/35"
              : "border-black/10 bg-white text-[#1f2937] [scrollbar-color:rgba(0,0,0,0.2)_transparent] [&::-webkit-scrollbar-thumb]:bg-black/15 hover:[&::-webkit-scrollbar-thumb]:bg-black/25"
          }`}
        >
          {options.map((opt) => {
            const isSel = opt.id === value;
            return (
              <li key={opt.id} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm ${
                    isSel
                      ? dark
                        ? "bg-violet-600/25 text-white"
                        : "bg-violet-100 text-violet-900"
                      : dark
                        ? "hover:bg-white/5"
                        : "hover:bg-gray-50"
                  }`}
                  onClick={() => {
                    onChange(opt.id);
                    close();
                  }}
                >
                  <NetworkAvatar option={opt} dark={dark} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{opt.label}</span>
                    {opt.subtitle ? (
                      <span className={`block truncate text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>
                        {opt.subtitle}
                      </span>
                    ) : null}
                  </span>
                  {isSel ? <Check className="h-4 w-4 shrink-0 text-violet-500" strokeWidth={2.5} aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function NetworkAvatar({ option, dark, size = "md" }) {
  const candidates = iconCandidatesForNetwork(option);
  const [attempt, setAttempt] = useState(0);

  const key = `${option?.id ?? ""}|${option?.imageUrl ?? ""}|${option?.chainId ?? ""}`;

  useEffect(() => {
    setAttempt(0);
  }, [key]);

  const box =
    size === "sm"
      ? "h-9 w-9 rounded-lg sm:h-10 sm:w-10"
      : "h-10 w-10 rounded-lg sm:h-11 sm:w-11 sm:rounded-xl";
  const imgClass =
    size === "sm"
      ? "h-9 w-9 rounded-lg object-cover sm:h-10 sm:w-10"
      : "h-10 w-10 rounded-lg object-cover sm:h-11 sm:w-11 sm:rounded-xl";

  const src = candidates[attempt];

  if (!candidates.length || attempt >= candidates.length || !src) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center ${box} border ${
          dark ? "border-white/10 bg-white/5" : "border-black/10 bg-gray-100"
        }`}
      >
        <Coins className={size === "sm" ? "h-4 w-4 text-violet-400 sm:h-4 sm:w-4" : "h-4 w-4 text-violet-500 sm:h-5 sm:w-5"} strokeWidth={1.75} aria-hidden />
      </span>
    );
  }

  return (
    <img
      key={`${src}-${attempt}`}
      src={src}
      alt=""
      className={`shrink-0 ${imgClass} border ${dark ? "border-white/10" : "border-black/10"}`}
      loading={size === "sm" ? "eager" : "lazy"}
      decoding="async"
      onError={() => setAttempt((a) => a + 1)}
    />
  );
}

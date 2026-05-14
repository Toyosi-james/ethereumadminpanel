import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { BarChart2, CircleDollarSign, Coins, History, Layers, Loader2, TrendingUp } from "lucide-react";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import OperationalMarquee from "../../components/layout/OperationalMarquee";
import { fetchCoinGeckoDetail, fetchCoinGeckoMarketChartPoints, fallbackCoinDisplay } from "../../api/coingecko";

/** Copy for the in-page horizontal ticker (below the metric grid). */
const MARQUEE_ITEMS = ["USD spot reference", "24h rolling metrics", "Venue-grade snapshot"];

/** Full USD formatter; tighter decimals for large prices. */
function fmtUsd(value) {
  if (!Number.isFinite(value) || value === 0) return "—";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 100 ? 2 : 4,
    minimumFractionDigits: value >= 100 ? 2 : 2,
  }).format(value);
}

/** Billions / millions style for cap and volume. */
function fmtCompactUsd(value) {
  if (!Number.isFinite(value) || value === 0) return "—";
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    compactDisplay: "short",
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

/** Circulating supply: compact integer-ish string. */
function fmtTokens(n) {
  if (!Number.isFinite(n) || n <= 0) return "—";
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2   }).format(n);
}

/**
 * Tailwind class fragments per card accent: left bar, corner glow, hover ring.
 * Keeps the six metric tiles visually distinct without extra runtime logic.
 */
/** @type {Record<string, { bar: string; orb: string; ring: string }>} */
const METRIC_ACCENTS = {
  violet: {
    bar: "from-violet-400 via-violet-500 to-fuchsia-500/70",
    orb: "from-violet-500/25 via-fuchsia-500/12 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(167,139,250,0.22),0_24px_56px_-28px_rgba(124,58,237,0.28)]",
  },
  cyan: {
    bar: "from-cyan-400 via-teal-500 to-emerald-500/65",
    orb: "from-cyan-500/22 via-teal-500/10 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(34,211,238,0.2),0_24px_56px_-28px_rgba(6,182,212,0.22)]",
  },
  fuchsia: {
    bar: "from-fuchsia-400 via-violet-500 to-cyan-400/55",
    orb: "from-fuchsia-500/22 via-violet-500/10 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(232,121,249,0.2),0_24px_56px_-28px_rgba(192,38,211,0.2)]",
  },
  emerald: {
    bar: "from-emerald-400 via-cyan-500 to-teal-600/60",
    orb: "from-emerald-500/20 via-cyan-500/8 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(52,211,153,0.2),0_24px_56px_-28px_rgba(16,185,129,0.18)]",
  },
  amber: {
    bar: "from-amber-400 via-orange-400 to-rose-500/55",
    orb: "from-amber-500/18 via-orange-500/8 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(251,191,36,0.22),0_24px_56px_-28px_rgba(245,158,11,0.15)]",
  },
  indigo: {
    bar: "from-indigo-400 via-violet-500 to-cyan-500/55",
    orb: "from-indigo-500/22 via-violet-500/10 to-transparent",
    ring: "group-hover:shadow-[0_0_0_1px_rgba(129,140,248,0.22),0_24px_56px_-28px_rgba(99,102,241,0.2)]",
  },
};

/**
 * One metric in the 3×2 grid under the hero: label, value (or skeleton), optional icon + accent.
 *
 * @param {{
 *   label: string;
 *   value: React.ReactNode;
 *   loading?: boolean;
 *   accent?: keyof typeof METRIC_ACCENTS;
 *   Icon?: import("lucide-react").LucideIcon;
 * }} props
 */
function MetricTile({ label, value, loading, accent = "violet", Icon = null }) {
  const a = METRIC_ACCENTS[accent] ?? METRIC_ACCENTS.violet;
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[color-mix(in_srgb,var(--dash-surface)_22%,var(--dash-surface-2))] shadow-[0_20px_48px_-34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 dark:border-white/[0.06] dark:shadow-[0_24px_52px_-36px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)] sm:rounded-3xl ${a.ring}`}
    >
      <div
        className={`pointer-events-none absolute inset-y-4 left-0 w-1 rounded-full bg-gradient-to-b ${a.bar} opacity-95 shadow-[0_0_14px_-2px_rgba(255,255,255,0.08)]`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${a.orb} blur-2xl`}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-px rounded-[inherit] bg-gradient-to-br from-white/[0.04] to-transparent opacity-50 dark:from-white/[0.03]" aria-hidden />

      <div className="relative flex min-h-[7.5rem] flex-col justify-between px-5 py-5 pl-6 sm:min-h-[7.75rem] sm:px-6 sm:py-6 sm:pl-7">
        <div className="flex items-start justify-between gap-3">
          <p className="max-w-[85%] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_90%,transparent)]">
            {label}
          </p>
          {Icon ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[color-mix(in_srgb,var(--dash-surface)_55%,transparent)] text-[color-mix(in_srgb,var(--dash-text-muted)_55%,transparent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition group-hover:border-white/[0.12] group-hover:text-[color-mix(in_srgb,var(--dash-text-muted)_80%,transparent)] dark:border-white/[0.06]">
              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />
            </span>
          ) : null}
        </div>
        <div className="mt-5 min-h-[2.5rem]">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--dash-surface)_55%,transparent)]" aria-hidden />
          ) : (
            <p className="text-[1.35rem] font-semibold tabular-nums leading-tight tracking-tight text-[color-mix(in_srgb,var(--dash-text)_99%,transparent)] sm:text-2xl md:text-[1.65rem]">
              {value}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * CoinGecko `market_chart` series as an SVG area chart + range slider.
 * `points`: `{ t: ms epoch, p: USD }[]`. `useId` keeps SVG gradient ids unique if multiple roots mount.
 *
 * @param {{ points: { t: number; p: number }[]; loading: boolean }} props
 */
function PriceChartSlider({ points, loading }) {
  const gradId = useId().replace(/:/g, "");
  const fillGrad = `cg-fill-${gradId}`;
  const strokeGrad = `cg-line-${gradId}`;
  const [sliderIdx, setSliderIdx] = useState(0);

  // Default scrub position: latest sample whenever the series reference updates (e.g. new coin).
  useEffect(() => {
    if (points.length) setSliderIdx(points.length - 1);
  }, [points]);

  // Normalized viewBox coordinates for path / polyline / cursor (preserveAspectRatio="none" stretches to CSS size).
  const geometry = useMemo(() => {
    if (!points.length) return null;
    const ps = points.map((x) => x.p);
    const min = Math.min(...ps);
    const max = Math.max(...ps);
    const span = max - min || 1;
    const w = 100;
    const h = 54;
    const pad = 5;
    const coords = points.map((pt, i) => {
      const x = (i / Math.max(1, points.length - 1)) * w;
      const y = h - pad - ((pt.p - min) / span) * (h - pad * 2);
      return { x, y, p: pt.p, t: pt.t };
    });
    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(" ");
    const areaPath = `${lineD} L ${w.toFixed(2)} ${h} L 0 ${h} Z`;
    const linePoints = coords.map((c) => `${c.x.toFixed(2)},${c.y.toFixed(2)}`).join(" ");
    return { coords, areaPath, linePoints, w, h };
  }, [points]);

  const maxIdx = Math.max(0, points.length - 1);
  // `sliderIdx` can briefly exceed `maxIdx` when `points` shrinks; keep reads in range.
  const safeIdx = Math.min(sliderIdx, maxIdx);

  const selected = points[safeIdx] ?? null;
  const selCoord = geometry?.coords[safeIdx] ?? null;
  const prevPoint = safeIdx > 0 ? points[safeIdx - 1] : null;
  // Percent move vs the previous chart sample (not vs 24h open).
  const sliderDelta =
    selected && prevPoint && prevPoint.p > 0 ? ((selected.p - prevPoint.p) / prevPoint.p) * 100 : null;

  if (loading && !points.length) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-white/[0.08] bg-[color-mix(in_srgb,var(--dash-surface)_38%,var(--dash-surface-2))] dark:border-white/[0.06]">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500/90" strokeWidth={2} aria-hidden />
      </div>
    );
  }

  if (!geometry || points.length < 2) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-3xl border border-dashed border-white/[0.12] bg-[color-mix(in_srgb,var(--dash-surface)_30%,transparent)] text-sm text-[color-mix(in_srgb,var(--dash-text-muted)_90%,transparent)]">
        Chart unavailable
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[color-mix(in_srgb,var(--dash-surface)_36%,var(--dash-surface-2))] p-6 shadow-[0_28px_64px_-36px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-8 md:p-10 dark:border-white/[0.07]">
      <div className="flex flex-col gap-1 border-b border-white/[0.06] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/[0.05]">
        <h3 className="text-lg font-semibold tracking-tight text-[color-mix(in_srgb,var(--dash-text)_98%,transparent)] sm:text-xl">
          Seven-day USD
        </h3>
        <p className="text-xs font-medium text-[color-mix(in_srgb,var(--dash-text-muted)_88%,transparent)]">
          Scrub the series
        </p>
      </div>

      <div className="relative mt-6 rounded-2xl border border-white/[0.08] bg-[color-mix(in_srgb,var(--dash-surface)_45%,transparent)] px-2 py-4 sm:px-4 sm:py-6 dark:border-white/[0.06]">
        <svg
          viewBox={`0 0 ${geometry.w} ${geometry.h}`}
          className="h-52 w-full overflow-visible sm:h-60 md:h-72"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <linearGradient id={fillGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id={strokeGrad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path d={geometry.areaPath} fill={`url(#${fillGrad})`} vectorEffect="non-scaling-stroke" />
          <polyline
            fill="none"
            stroke={`url(#${strokeGrad})`}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            points={geometry.linePoints}
          />
          {selCoord ? (
            <g vectorEffect="non-scaling-stroke">
              <line
                x1={selCoord.x}
                y1="0"
                x2={selCoord.x}
                y2={geometry.h}
                stroke="rgba(148, 163, 184, 0.45)"
                strokeWidth="0.45"
                strokeDasharray="1.2 2"
              />
              <circle
                cx={selCoord.x}
                cy={selCoord.y}
                r="2.1"
                fill="rgba(255,255,255,0.95)"
                stroke={`url(#${strokeGrad})`}
                strokeWidth="0.55"
              />
            </g>
          ) : null}
        </svg>
      </div>

      <div className="mt-8 space-y-5">
        <label htmlFor="markets-price-slider" className="sr-only">
          Position on price chart
        </label>
        <input
          id="markets-price-slider"
          type="range"
          min={0}
          max={maxIdx}
          step={1}
          value={safeIdx}
          onChange={(e) => setSliderIdx(Number(e.target.value))}
          disabled={points.length < 2}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[color-mix(in_srgb,var(--dash-border)_55%,transparent)] accent-violet-600 disabled:cursor-not-allowed disabled:opacity-40 dark:accent-cyan-400 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-white/30 [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-violet-500 [&::-webkit-slider-thumb]:to-cyan-500 [&::-webkit-slider-thumb]:shadow-[0_4px_16px_-4px_rgba(124,58,237,0.55)]"
        />
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/[0.06] pt-5 dark:border-white/[0.05]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
              Price at point
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums tracking-tight text-[color-mix(in_srgb,var(--dash-text)_98%,transparent)] sm:text-3xl">
              {selected ? fmtUsd(selected.p) : "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
              Step change
            </p>
            <p
              className={`mt-1 text-sm font-semibold tabular-nums ${
                sliderDelta == null || !Number.isFinite(sliderDelta)
                  ? "text-[color-mix(in_srgb,var(--dash-text-muted)_85%,transparent)]"
                  : sliderDelta >= 0
                    ? "text-emerald-500 dark:text-emerald-400"
                    : "text-rose-500 dark:text-rose-400"
              }`}
            >
              {sliderDelta == null || !Number.isFinite(sliderDelta)
                ? "—"
                : `${sliderDelta >= 0 ? "+" : ""}${sliderDelta.toFixed(3)}%`}
            </p>
            <p className="mt-1 text-xs text-[color-mix(in_srgb,var(--dash-text-muted)_90%,transparent)]">
              {selected
                ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
                    new Date(selected.t)
                  )
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * `/markets` — standalone layout (no dashboard sidebar). Data: CoinGecko detail + 7d market chart;
 * optional synthetic series when chart is empty but spot price exists (see `loadCoin`).
 */
export default function CryptoMarketsPage() {
  const coinId = "bitcoin";
  const [detail, setDetail] = useState(() => fallbackCoinDisplay("bitcoin"));
  const [loading, setLoading] = useState(true);
  const [chartPoints, setChartPoints] = useState(/** @type {{ t: number; p: number }[]} */ ([]));
  const [chartLoading, setChartLoading] = useState(true);

  const loadCoin = useCallback(async (id) => {
    setLoading(true);
    setChartLoading(true);
    setChartPoints([]);
    try {
      const [d, pts] = await Promise.all([fetchCoinGeckoDetail(id), fetchCoinGeckoMarketChartPoints(id, 7)]);
      setDetail(d);
      let points = pts;
      // CoinGecko may return [] when rate-limited or id missing; keep slider UX with a mild synthetic curve.
      if (!points.length && d.currentPriceUsd > 0) {
        const now = Date.now();
        const day = 86400000;
        points = Array.from({ length: 24 }, (_, i) => ({
          t: now - (23 - i) * (day / 4),
          p: d.currentPriceUsd * (1 + (Math.sin(i / 3) * 0.015 - 0.007)),
        }));
      }
      setChartPoints(points);
    } finally {
      setLoading(false);
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoin(coinId);
  }, [coinId, loadCoin]);

  const changePositive = detail.change24hPct >= 0;

  // Colored % string for the "Market change 24h" tile (depends on `loading` to avoid flash of 0%).
  const changeDisplay = useMemo(() => {
    if (loading) return "—";
    return (
      <span className={changePositive ? "text-emerald-500 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"}>
        {changePositive ? "+" : ""}
        {detail.change24hPct.toFixed(2)}%
      </span>
    );
  }, [loading, changePositive, detail.change24hPct]);

  /** Shared horizontal padding so header, hero, grid, and chart align. */
  const contentGutter = "px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16";

  const footer = <ConsoleFooter />;

  return (
    <StandaloneActionLayout
      footer={footer}
      mainBleed
      backdrop="mesh"
      headerBackTo="/dashboard"
      headerBackLabel="Operational overview"
      denseHeaderSurface
    >
      <div className="relative w-full max-w-none overflow-x-hidden space-y-10 pb-12 sm:space-y-12">
        {/* Ambient blobs (non-interactive) */}
        <div
          className="pointer-events-none absolute right-0 top-0 h-96 w-[min(100%,28rem)] rounded-full bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-transparent blur-3xl dark:from-violet-500/25"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-0 top-48 h-80 w-[min(100%,24rem)] rounded-full bg-gradient-to-tr from-cyan-500/15 to-transparent blur-3xl dark:from-cyan-400/12"
          aria-hidden
        />

        <header className={`relative border-b border-white/[0.06] pb-10 pt-2 dark:border-white/[0.05] ${contentGutter}`}>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[color-mix(in_srgb,var(--dash-text)_98%,transparent)] sm:text-4xl md:text-[2.35rem] md:leading-tight">
            Crypto markets and updates
          </h1>
        </header>

        {/* Sketch: outer frame → two inner boxes (long: symbol + name; small: logo only) */}
        <section
          className={`w-full ${contentGutter}`}
          aria-label="Selected asset"
        >
          <div className="w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[color-mix(in_srgb,var(--dash-surface)_32%,var(--dash-surface-2))] p-3 shadow-[0_28px_72px_-40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:rounded-3xl sm:p-4 md:p-5 dark:border-white/[0.08] dark:shadow-[0_32px_80px_-44px_rgba(0,0,0,0.72)]">
            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:min-h-[12rem] sm:grid-cols-[1fr_auto] sm:items-stretch sm:gap-4 md:gap-5">
              {/* Long box — symbol, then full name */}
              <div className="flex min-h-[10.5rem] min-w-0 flex-col justify-center rounded-2xl border border-white/[0.1] bg-[color-mix(in_srgb,var(--dash-surface-2)_88%,var(--dash-surface))] px-6 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:min-h-0 sm:rounded-3xl sm:px-8 sm:py-10 md:px-10 md:py-12 dark:border-white/[0.07]">
                {loading ? (
                  <div className="flex items-center gap-3 text-[color-mix(in_srgb,var(--dash-text-muted)_90%,transparent)]">
                    <Loader2 className="h-8 w-8 shrink-0 animate-spin text-violet-500" strokeWidth={2} aria-hidden />
                    <span className="text-sm font-medium">Loading…</span>
                  </div>
                ) : (
                  <>
                    <h2
                      id="asset-hero"
                      className="font-mono text-4xl font-bold tracking-[0.12em] text-[color-mix(in_srgb,var(--dash-text)_98%,transparent)] sm:text-5xl md:text-6xl lg:text-7xl md:tracking-[0.14em]"
                    >
                      {detail.symbol}
                    </h2>
                    <p className="mt-3 text-lg font-medium leading-snug text-[color-mix(in_srgb,var(--dash-text-muted)_96%,transparent)] sm:mt-4 sm:text-xl md:text-2xl lg:text-3xl">
                      {detail.name}
                    </p>
                  </>
                )}
              </div>

              {/* Small box — logo only (compact square; sketch: small box at end) */}
              <div className="mx-auto flex w-full max-w-[11.5rem] justify-center sm:mx-0 sm:max-w-none sm:w-[min(34vw,13.5rem)] sm:justify-end sm:shrink-0 md:w-[min(32vw,15rem)] lg:w-60">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-[color-mix(in_srgb,var(--dash-surface)_70%,transparent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:rounded-3xl dark:border-white/[0.09]">
                  {loading ? (
                    <div className="absolute inset-4 animate-pulse rounded-xl bg-[color-mix(in_srgb,var(--dash-surface-2)_65%,transparent)]" aria-hidden />
                  ) : detail.imageUrl ? (
                    <img
                      src={detail.imageUrl}
                      alt=""
                      className="h-full w-full object-contain p-4 sm:p-5"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-4xl font-bold opacity-25 sm:text-5xl">
                      {detail.symbol.slice(0, 1)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Six summary stats from `detail` (see `fetchCoinGeckoDetail` / `normalizeCoinDetail`) */}
        <div className={`grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 ${contentGutter}`}>
          <MetricTile label="Market cap" value={fmtCompactUsd(detail.marketCapUsd)} loading={loading} accent="violet" Icon={Coins} />
          <MetricTile label="Market price" value={fmtUsd(detail.currentPriceUsd)} loading={loading} accent="cyan" Icon={CircleDollarSign} />
          <MetricTile label="Prior price" value={fmtUsd(detail.priceBefore24hUsd)} loading={loading} accent="fuchsia" Icon={History} />
          <MetricTile label="Market change 24h" value={changeDisplay} loading={loading} accent="emerald" Icon={TrendingUp} />
          <MetricTile label="24h volume" value={fmtCompactUsd(detail.volume24hUsd)} loading={loading} accent="amber" Icon={BarChart2} />
          <MetricTile label="Tokens" value={fmtTokens(detail.circulatingSupply)} loading={loading} accent="indigo" Icon={Layers} />
        </div>

        {/* Ticker strip — same horizontal inset as metric cards (`contentGutter`) */}
        <div className={`w-full ${contentGutter}`}>
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[color-mix(in_srgb,var(--dash-surface-2)_78%,transparent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-md dark:border-white/[0.06] sm:rounded-3xl">
            <OperationalMarquee
              items={MARQUEE_ITEMS}
              durationSec={42}
              regionAriaLabel="Market desk ticker"
              className="border-0 bg-transparent shadow-none backdrop-blur-none"
            />
          </div>
        </div>

        {/* SVG chart + native range input bound to the same series */}
        <section className={`relative w-full ${contentGutter}`} aria-label="Price chart">
          <PriceChartSlider points={chartPoints} loading={chartLoading} />
        </section>
      </div>
    </StandaloneActionLayout>
  );
}

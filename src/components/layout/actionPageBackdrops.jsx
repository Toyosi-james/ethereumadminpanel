import { useEffect, useRef } from "react";

/**
 * ### Motion backgrounds for console + auth routes
 *
 * **Stack (back → front)**
 * 1. Route shell (`StandaloneActionLayout` or `.eth-bg`) establishes tone.
 * 2. **`OceanMotionBackdrop`** — procedural wave canvas + soft radials (`backdrop="ocean"`).
 * 3. **`DuskGradientMeshBackdrop`** — dusk mesh + blooms (`backdrop="mesh"` or auth variant under `.eth-bg`).
 * 4. *(Planned)* **Lottie loops** — ship lightweight `.json` / `.lottie` scenes **above** the canvases but **below** readable UI:
 *    - `pointer-events-none absolute inset-0` wrapper, `z-index` between backdrop roots (`z-0` … `z-[1]`) and page content (`z-10`).
 *    - Respect `prefers-reduced-motion`: hide or swap to first-frame poster.
 *    - Auth pages reserve pigment overlays at `z-[2]` — keep Lottie **under** those overlays so contrast stays WCAG-friendly.
 *
 * Treasury pages choose ocean vs mesh via `StandaloneActionLayout`’s `backdrop` prop so art direction stays centralized.
 */

export function OceanMotionBackdrop({ dark }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      const t = 0;
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      const base = ctx.createLinearGradient(0, 0, 0, h);
      if (dark) {
        base.addColorStop(0, "rgba(14, 116, 144, 0.065)");
        base.addColorStop(0.32, "rgba(67, 56, 202, 0.078)");
        base.addColorStop(0.7, "rgba(30, 58, 138, 0.11)");
        base.addColorStop(1, "rgba(2, 6, 23, 0.34)");
      } else {
        base.addColorStop(0, "rgba(14, 165, 233, 0.08)");
        base.addColorStop(0.36, "rgba(99, 102, 241, 0.08)");
        base.addColorStop(0.72, "rgba(2, 132, 199, 0.11)");
        base.addColorStop(1, "rgba(71, 85, 105, 0.12)");
      }
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      const sunStreak = ctx.createRadialGradient(w * 0.6, h * 0.08, 0, w * 0.6, h * 0.08, h * 0.55);
      sunStreak.addColorStop(0, dark ? "rgba(103, 232, 249, 0.13)" : "rgba(125, 211, 252, 0.24)");
      sunStreak.addColorStop(0.45, dark ? "rgba(125, 211, 252, 0.082)" : "rgba(139, 92, 246, 0.11)");
      sunStreak.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sunStreak;
      ctx.fillRect(0, 0, w, h);

      const stormBand = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.6);
      stormBand.addColorStop(0, dark ? "rgba(148, 163, 184, 0.05)" : "rgba(99, 102, 241, 0.055)");
      stormBand.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = stormBand;
      ctx.fillRect(0, 0, w, h);

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.29,
        amplitude: h * 0.03,
        wavelength: w * 0.54,
        speed: 0.92,
        phase: t,
        fill: dark ? "rgba(129, 140, 248, 0.125)" : "rgba(129, 140, 248, 0.11)",
        stroke: dark ? "rgba(224, 231, 255, 0.34)" : "rgba(99, 102, 241, 0.3)",
        lineWidth: 1.35,
        step: 7,
      });

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.45,
        amplitude: h * 0.054,
        wavelength: w * 0.8,
        speed: 0.7,
        phase: t + 1.5,
        fill: dark ? "rgba(34, 211, 238, 0.11)" : "rgba(56, 189, 248, 0.092)",
        stroke: dark ? "rgba(165, 243, 252, 0.34)" : "rgba(14, 165, 233, 0.29)",
        lineWidth: 1.45,
        step: 8,
      });

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.62,
        amplitude: h * 0.069,
        wavelength: w * 0.96,
        speed: 0.56,
        phase: t + 2.9,
        fill: dark ? "rgba(14, 165, 233, 0.1)" : "rgba(14, 165, 233, 0.082)",
        stroke: dark ? "rgba(56, 189, 248, 0.28)" : "rgba(2, 132, 199, 0.22)",
        lineWidth: 1.6,
        step: 8,
      });

      drawWaveLayer(ctx, {
        w,
        h,
        yBase: h * 0.79,
        amplitude: h * 0.088,
        wavelength: w * 1.12,
        speed: 0.48,
        phase: t + 4.2,
        fill: dark ? "rgba(8, 47, 73, 0.42)" : "rgba(2, 132, 199, 0.14)",
        stroke: dark ? "rgba(34, 211, 238, 0.23)" : "rgba(8, 145, 178, 0.19)",
        lineWidth: 1.75,
        step: 9,
      });

      drawFoamBands(ctx, {
        w,
        h,
        phase: t,
        dark,
      });
    }

    resize();

    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
    };
  }, [dark]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full opacity-75 blur-[1.5px]" />
      <div
        className={`absolute inset-0 ${
          dark
            ? "bg-[radial-gradient(ellipse_at_30%_15%,rgba(34,211,238,0.045),transparent_48%),radial-gradient(ellipse_at_70%_35%,rgba(124,58,237,0.065),transparent_52%),radial-gradient(ellipse_105%_95%_at_50%_55%,transparent_38%,rgba(2,6,23,0.55)_100%)]"
            : "bg-[radial-gradient(ellipse_at_30%_15%,rgba(56,189,248,0.06),transparent_48%),radial-gradient(ellipse_at_70%_35%,rgba(139,92,246,0.06),transparent_52%)]"
        }`}
      />
    </div>
  );
}

function drawWaveLayer(
  ctx,
  { w, h, yBase, amplitude, wavelength, speed, phase, fill, stroke, lineWidth = 1.2, step = 8 }
) {
  ctx.beginPath();
  ctx.moveTo(0, yBase);
  for (let x = 0; x <= w; x += step) {
    const y = yBase + Math.sin((x / wavelength) * Math.PI * 2 + phase * speed) * amplitude;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.beginPath();
  for (let x = 0; x <= w; x += step) {
    const y = yBase + Math.sin((x / wavelength) * Math.PI * 2 + phase * speed) * amplitude;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawFoamBands(ctx, { w, h, phase, dark }) {
  const bands = [
    { yBase: h * 0.47, amp: h * 0.013, wave: w * 0.3, speed: 1.08, alpha: dark ? 0.23 : 0.2 },
    { yBase: h * 0.66, amp: h * 0.016, wave: w * 0.38, speed: 0.94, alpha: dark ? 0.2 : 0.17 },
  ];

  for (const band of bands) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = band.yBase + Math.sin((x / band.wave) * Math.PI * 2 + phase * band.speed) * band.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = dark ? `rgba(224, 231, 255, ${band.alpha})` : `rgba(255, 255, 255, ${band.alpha})`;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
}

/**
 * Radial dusk mesh. Use `variant="auth"` on login/register: oversized blobs + blended pigment so `.eth-bg` stays readable while the mesh stays obvious.
 * @param {{ dark: boolean; variant?: 'default' | 'auth'; position?: 'fixed' | 'absolute' }} props
 */
export function DuskGradientMeshBackdrop({ dark, variant = "default", position = "fixed" }) {
  const canvasRef = useRef(null);
  const auth = variant === "auth";
  /** Auth screens: much larger mesh shapes than standalone treasury pages */
  const L = auth ? 2.12 : 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function meshEllipse(x, y, rx, ry, innerRgba) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, innerRgba);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function draw() {
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      const base = ctx.createLinearGradient(0, 0, w * 0.55, h * 1.05);
      if (dark) {
        if (auth) {
          base.addColorStop(0, "rgba(14, 116, 144, 0.17)");
          base.addColorStop(0.38, "rgba(67, 56, 202, 0.19)");
          base.addColorStop(0.62, "rgba(30, 58, 138, 0.21)");
          base.addColorStop(1, "rgba(2, 6, 23, 0.46)");
        } else {
          base.addColorStop(0, "rgba(14, 116, 144, 0.28)");
          base.addColorStop(0.38, "rgba(67, 56, 202, 0.30)");
          base.addColorStop(0.62, "rgba(30, 58, 138, 0.34)");
          base.addColorStop(1, "rgba(2, 6, 23, 0.60)");
        }
      } else if (auth) {
        base.addColorStop(0, "rgba(148, 163, 253, 0.32)");
        base.addColorStop(0.34, "rgba(165, 180, 252, 0.26)");
        base.addColorStop(0.58, "rgba(125, 164, 207, 0.22)");
        base.addColorStop(1, "rgba(71, 85, 105, 0.28)");
      } else {
        base.addColorStop(0, "rgba(148, 163, 253, 0.34)");
        base.addColorStop(0.34, "rgba(165, 180, 252, 0.26)");
        base.addColorStop(0.58, "rgba(125, 164, 207, 0.24)");
        base.addColorStop(1, "rgba(71, 85, 105, 0.38)");
      }
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      if (dark) {
        meshEllipse(
          w * 0.18,
          h * 0.22,
          w * 0.42 * L,
          h * 0.26 * L,
          auth ? "rgba(99, 102, 241, 0.15)" : "rgba(99, 102, 241, 0.18)"
        );
        meshEllipse(
          w * 0.78,
          h * 0.28,
          w * 0.38 * L,
          h * 0.3 * L,
          auth ? "rgba(14, 165, 233, 0.096)" : "rgba(14, 165, 233, 0.115)"
        );
        meshEllipse(
          w * 0.52,
          h * 0.45,
          w * 0.48 * L,
          h * 0.32 * L,
          auth ? "rgba(129, 140, 248, 0.112)" : "rgba(129, 140, 248, 0.135)"
        );
        meshEllipse(
          w * 0.35,
          h * 0.72,
          w * 0.44 * L,
          h * 0.34 * L,
          auth ? "rgba(30, 64, 175, 0.112)" : "rgba(30, 64, 175, 0.155)"
        );
        meshEllipse(
          w * 0.72,
          h * 0.76,
          w * 0.4 * L,
          h * 0.3 * L,
          auth ? "rgba(8, 145, 178, 0.086)" : "rgba(8, 145, 178, 0.105)"
        );
        meshEllipse(
          w * 0.5,
          h * 0.18,
          w * 0.55 * L,
          h * 0.2 * L,
          auth ? "rgba(56, 189, 248, 0.062)" : "rgba(56, 189, 248, 0.075)"
        );
      } else {
        meshEllipse(
          w * 0.15,
          h * 0.2,
          w * 0.38 * L,
          h * 0.28 * L,
          auth ? "rgba(129, 140, 248, 0.3)" : "rgba(129, 140, 248, 0.34)"
        );
        meshEllipse(
          w * 0.75,
          h * 0.26,
          w * 0.42 * L,
          h * 0.32 * L,
          auth ? "rgba(147, 197, 253, 0.24)" : "rgba(147, 197, 253, 0.28)"
        );
        meshEllipse(
          w * 0.48,
          h * 0.42,
          w * 0.52 * L,
          h * 0.36 * L,
          auth ? "rgba(99, 102, 241, 0.2)" : "rgba(99, 102, 241, 0.22)"
        );
        meshEllipse(
          w * 0.28,
          h * 0.68,
          w * 0.45 * L,
          h * 0.38 * L,
          auth ? "rgba(56, 189, 248, 0.2)" : "rgba(56, 189, 248, 0.22)"
        );
        meshEllipse(
          w * 0.7,
          h * 0.72,
          w * 0.44 * L,
          h * 0.34 * L,
          auth ? "rgba(79, 119, 184, 0.18)" : "rgba(79, 119, 184, 0.2)"
        );
        meshEllipse(
          w * 0.52,
          h * 0.12,
          w * 0.48 * L,
          h * 0.22 * L,
          auth ? "rgba(226, 232, 255, 0.26)" : "rgba(226, 232, 255, 0.28)"
        );
      }

      const wash = ctx.createLinearGradient(0, h * 0.35, w, h * 0.92);
      if (dark) {
        wash.addColorStop(0, "rgba(255, 255, 255, 0)");
        wash.addColorStop(0.5, auth ? "rgba(125, 211, 252, 0.026)" : "rgba(125, 211, 252, 0.024)");
        wash.addColorStop(1, auth ? "rgba(129, 140, 248, 0.036)" : "rgba(129, 140, 248, 0.04)");
      } else {
        wash.addColorStop(0, "rgba(255, 255, 255, 0)");
        wash.addColorStop(0.52, auth ? "rgba(241, 245, 249, 0.055)" : "rgba(241, 245, 249, 0.06)");
        wash.addColorStop(1, auth ? "rgba(71, 85, 105, 0.1)" : "rgba(71, 85, 105, 0.14)");
      }
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
    };
  }, [dark, auth]);

  const rootPosition =
    position === "absolute"
      ? "pointer-events-none absolute inset-0 z-[1] min-h-full w-full overflow-hidden"
      : "pointer-events-none fixed inset-0 z-0 overflow-hidden";

  const canvasBlur = auth ? "blur-[0.5px]" : "blur-[1.75px]";
  const canvasOpacity = auth ? "opacity-[0.74]" : dark ? "opacity-[0.71]" : "opacity-[0.56]";

  return (
    <div className={rootPosition} aria-hidden>
      <canvas ref={canvasRef} className={`h-full w-full ${canvasBlur} ${canvasOpacity}`} />
      {/* Corner cyan / violet */}
      <div
        className={`absolute inset-0 ${
          dark
            ? auth
              ? "bg-[radial-gradient(ellipse_145%_115%_at_18%_8%,rgba(34,211,238,0.076),transparent_52%),radial-gradient(ellipse_135%_110%_at_82%_28%,rgba(124,58,237,0.078),transparent_54%)]"
              : "bg-[radial-gradient(ellipse_at_30%_14%,rgba(34,211,238,0.065),transparent_46%),radial-gradient(ellipse_at_72%_34%,rgba(124,58,237,0.085),transparent_50%)]"
            : auth
              ? "bg-[radial-gradient(ellipse_145%_115%_at_18%_8%,rgba(56,189,248,0.092),transparent_52%),radial-gradient(ellipse_135%_110%_at_82%_28%,rgba(124,58,237,0.088),transparent_54%)]"
              : "bg-[radial-gradient(ellipse_at_28%_12%,rgba(56,189,248,0.045),transparent_46%),radial-gradient(ellipse_at_74%_36%,rgba(124,58,237,0.048),transparent_52%)]"
        }`}
      />
      {/* Edge vignette — light touch on auth so eth-bg stays visible */}
      <div
        className={
          dark
            ? auth
              ? "absolute inset-0 bg-[radial-gradient(ellipse_98%_94%_at_50%_48%,transparent_42%,rgba(2,6,23,0.24)_100%)]"
              : "absolute inset-0 bg-[radial-gradient(ellipse_92%_88%_at_50%_52%,transparent_22%,rgba(2,6,23,0.52)_100%)]"
            : auth
              ? "absolute inset-0 bg-[radial-gradient(ellipse_98%_94%_at_50%_48%,transparent_48%,rgba(51,65,85,0.11)_100%)]"
              : "absolute inset-0 bg-[radial-gradient(ellipse_90%_86%_at_50%_50%,transparent_34%,rgba(51,65,85,0.18)_100%)]"
        }
      />
      {/* Center bloom — oversized on auth */}
      <div
        className={`absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
          auth
            ? `blur-[128px] h-[min(56rem,82vh)] w-[min(98vw,72rem)]`
            : `blur-3xl ${dark ? "h-[min(22rem,52vh)] w-[min(92vw,38rem)]" : "h-[min(22rem,52vh)] w-[min(92vw,38rem)]"}`
        } ${
          dark
            ? auth
              ? "bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.11)_0%,rgba(99,102,241,0.088)_36%,transparent_66%)]"
              : "bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.11)_0%,rgba(99,102,241,0.092)_40%,transparent_70%)]"
            : auth
              ? "bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.16)_0%,rgba(99,102,241,0.12)_36%,transparent_66%)]"
              : "bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.11)_0%,rgba(129,140,248,0.085)_44%,transparent_74%)] opacity-[0.55]"
        }`}
      />
      {/* Top / bottom veils */}
      <div
        className={
          dark
            ? auth
              ? "absolute inset-x-0 top-0 h-[min(42vh,24rem)] bg-gradient-to-b from-[#020617]/30 via-[#020617]/10 to-transparent"
              : "absolute inset-x-0 top-0 h-[min(38vh,22rem)] bg-gradient-to-b from-[#020617]/46 via-[#020617]/16 to-transparent"
            : auth
              ? "absolute inset-x-0 top-0 h-[min(42vh,24rem)] bg-gradient-to-b from-indigo-200/22 via-sky-100/08 to-transparent"
              : "absolute inset-x-0 top-0 h-[min(36vh,20rem)] bg-gradient-to-b from-slate-300/22 via-slate-200/10 to-transparent"
        }
      />
      <div
        className={
          dark
            ? auth
              ? "absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#020617]/38 via-transparent to-transparent"
              : "absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#020617]/56 via-transparent to-transparent"
            : auth
              ? "absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-slate-500/18 via-slate-400/06 to-transparent"
              : "absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-slate-400/24 via-slate-300/08 to-transparent"
        }
      />
    </div>
  );
}

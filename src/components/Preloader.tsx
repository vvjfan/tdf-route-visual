import { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [leaving, setLeaving] = useState(false);
  const [kmCount, setKmCount] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
      return;
    }

    const duration = 1250;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setKmCount(Math.round(eased * 3318));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const leaveTimer = window.setTimeout(() => {
      setLeaving(true);
    }, 1280);

    const doneTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 1960);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`preloader-curtain paper-grain fixed inset-0 z-50 flex flex-col justify-between bg-[var(--paper)] p-6 sm:p-10 text-[var(--ink)] ${
        leaving ? 'is-leaving' : ''
      }`}
      aria-hidden={leaving}
    >
      {/* Top Swiss registration corners */}
      <div className="flex items-start justify-between border-b border-[var(--ink-hairline)] pb-4">
        <div className="flex items-center gap-3">
          <span className="inline-block h-3.5 w-3.5 bg-[var(--jaune)] border border-[var(--ink)]" />
          <span className="font-mono-telemetry text-xs tracking-[0.18em] uppercase">
            Tour de France · 113e Édition
          </span>
        </div>
        <span className="font-mono-telemetry text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
          04 — 26 JUL 2026
        </span>
      </div>

      {/* Center monumental title & animated elevation horizon */}
      <div className="mx-auto w-full max-w-2xl">
        <p className="font-mono-telemetry text-[11px] uppercase tracking-[0.22em] text-[var(--ink-muted)] mb-3">
          Cartographic Route Relief · Barcelona → Paris
        </p>
        <h1 className="font-serif-editorial text-4xl sm:text-6xl tracking-tight leading-[0.95] mb-8">
          21 Stages Across the <span className="italic">Alps &amp; Pyrenees</span>
        </h1>

        {/* Animated elevation trace */}
        <div className="relative border-t border-b border-[var(--ink-hairline)] py-5">
          <svg
            viewBox="0 0 600 84"
            className="w-full h-16 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M0,74 L32,70 L68,38 L92,56 L128,62 L166,18 L200,72 L248,66 L286,34 L318,68 L368,26 L414,20 L452,66 L488,24 L526,16 L556,4 L584,68 L600,70"
              fill="none"
              stroke="rgba(17,17,16,0.14)"
              strokeWidth="1.5"
            />
            <path
              d="M0,74 L32,70 L68,38 L92,56 L128,62 L166,18 L200,72 L248,66 L286,34 L318,68 L368,26 L414,20 L452,66 L488,24 L526,16 L556,4 L584,68 L600,70"
              fill="none"
              stroke="#111110"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={Math.max(0, 100 - (kmCount / 3318) * 100)}
            />
            <circle
              cx="556"
              cy="4"
              r="3.5"
              fill="#FFD400"
              stroke="#111110"
              strokeWidth="1.5"
              opacity={kmCount > 2900 ? 1 : 0}
            />
          </svg>
        </div>

        <div className="mt-4 flex items-center justify-between font-mono-telemetry text-xs">
          <span className="text-[var(--ink-muted)] uppercase tracking-[0.14em]">
            Sculpting Topographic Mesh
          </span>
          <span className="text-sm font-semibold tracking-wider">
            {String(kmCount).padStart(4, '0')} / 3318 KM
          </span>
        </div>
      </div>

      {/* Bottom Swiss footer */}
      <div className="flex items-center justify-between border-t border-[var(--ink-hairline)] pt-4 font-mono-telemetry text-[11px] text-[var(--ink-muted)] uppercase tracking-[0.16em]">
        <span>54,440 M Vertical Gain</span>
        <span>41.38°N → 48.87°N</span>
      </div>
    </div>
  );
}

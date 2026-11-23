import { useEffect, useRef, useState } from 'react';
import type { TourEdition } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedEditionMetadata } from '../i18n/localization';

interface PreloaderProps {
  edition: TourEdition;
  onComplete: () => void;
}

export function Preloader({ edition, onComplete }: PreloaderProps) {
  const { locale, t } = useI18n();
  const locMeta = getLocalizedEditionMetadata(edition, locale);
  const totalKm = edition.metadata.totalDistanceKm;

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
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setKmCount(Math.round(eased * totalKm));

      if (progress < 1) {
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
  }, [onComplete, totalKm]);

  const [dotCx, dotCy] = edition.preloaderPeakDot;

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
            {t.preloader.brandHeader(locMeta.edition)}
          </span>
        </div>
        <span className="font-mono-telemetry text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
          {locMeta.datesCompact}
        </span>
      </div>

      {/* Center monumental title & animated elevation horizon */}
      <div className="mx-auto w-full max-w-2xl">
        <p className="font-mono-telemetry text-[11px] uppercase tracking-[0.22em] text-[var(--ink-muted)] mb-3">
          {locMeta.preloaderEyebrow}
        </p>
        <h1
          className={`font-serif-editorial tracking-tight mb-8 ${
            locale === 'zh-CN'
              ? 'text-3xl sm:text-5xl leading-[1.18]'
              : 'text-4xl sm:text-6xl leading-[0.95]'
          }`}
        >
          {t.preloader.titlePrefix}
          <span className={locale === 'zh-CN' ? '' : 'italic'}>{locMeta.preloaderAccent}</span>
          {t.preloader.titleSuffix}
        </h1>

        {/* Animated elevation trace */}
        <div className="relative border-t border-b border-[var(--ink-hairline)] py-5">
          <svg
            viewBox="0 0 600 84"
            className="w-full h-16 overflow-visible"
            aria-hidden="true"
          >
            <path
              d={edition.preloaderPath}
              fill="none"
              stroke="rgba(17,17,16,0.14)"
              strokeWidth="1.5"
            />
            <path
              d={edition.preloaderPath}
              fill="none"
              stroke="#111110"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={Math.max(0, 100 - (kmCount / totalKm) * 100)}
            />
            <circle
              cx={dotCx}
              cy={dotCy}
              r="3.5"
              fill="#FFD400"
              stroke="#111110"
              strokeWidth="1.5"
              opacity={kmCount > totalKm * 0.85 ? 1 : 0}
            />
          </svg>
        </div>

        <div className="mt-4 flex items-center justify-between font-mono-telemetry text-xs">
          <span className="text-[var(--ink-muted)] uppercase tracking-[0.14em]">
            {t.preloader.status}
          </span>
          <span className="text-sm font-semibold tracking-wider">
            {t.preloader.kmProgress(String(kmCount).padStart(4, '0'), totalKm)}
          </span>
        </div>
      </div>

      {/* Bottom Swiss footer */}
      <div className="flex items-center justify-between border-t border-[var(--ink-hairline)] pt-4 font-mono-telemetry text-[11px] text-[var(--ink-muted)] uppercase tracking-[0.16em]">
        <span>{t.preloader.verticalGain(locMeta.totalElevationGainM.toLocaleString())}</span>
        <span>{locMeta.latSpanLabel}</span>
      </div>
    </div>
  );
}

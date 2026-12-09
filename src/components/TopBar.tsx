import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import {
  CalendarPlus,
  Clock,
  Compass,
  Keyboard,
  ListFilter,
  Loader2,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { TOUR_YEARS } from '../data/editions';
import type { TourEdition, TourYear } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedEditionMetadata } from '../i18n/localization';
import { getUserTimeZoneShort } from '../utils/timezone';

export interface TopBarProps {
  edition: TourEdition;
  activeStage: number;
  watchlistCount: number;
  showDualTime: boolean;
  isSwitchingEdition?: boolean;
  geoLabelRef: RefObject<HTMLSpanElement | null>;
  onChangeEdition: (year: TourYear) => void;
  onGoOverview: () => void;
  onToggleDualTime: () => void;
  onOpenIndex: (watchlistOnly?: boolean) => void;
  onExportFullIcs: () => void;
  onOpenShortcuts: () => void;
}

export function TopBar({
  edition,
  activeStage,
  watchlistCount,
  showDualTime,
  isSwitchingEdition = false,
  geoLabelRef,
  onChangeEdition,
  onGoOverview,
  onToggleDualTime,
  onOpenIndex,
  onExportFullIcs,
  onOpenShortcuts,
}: TopBarProps) {
  const { locale, setLocale, t } = useI18n();
  const locMeta = getLocalizedEditionMetadata(edition, locale);
  const localTzAbbr = getUserTimeZoneShort(locale);

  const [optionsOpen, setOptionsOpen] = useState(false);
  const optionsWrapRef = useRef<HTMLDivElement>(null);
  const optionsBtnRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!optionsOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        optionsWrapRef.current &&
        !optionsWrapRef.current.contains(e.target as Node)
      ) {
        setOptionsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOptionsOpen(false);
        optionsBtnRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [optionsOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-7 py-3 sm:py-5">
      {/* Left Cluster: Brand + Integrated 2026|2027 Switcher + Conditional Overview (0) */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onGoOverview}
          className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-2 sm:px-3.5 py-1.5 backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer whitespace-nowrap shrink-0"
          aria-label={t.topBar.brandAriaLabel(edition.year)}
        >
          <span
            className="inline-block h-3 w-3 shrink-0 rounded-[2px] border border-[var(--ink)] bg-[var(--jaune)] transition-transform group-hover:scale-110"
            aria-hidden="true"
          />
          <span className="sm:hidden font-mono-telemetry text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink)]">
            {t.topBar.brandMinimal}
          </span>
          <span className="hidden sm:inline font-mono-telemetry text-xs font-semibold tracking-[0.12em] uppercase text-[var(--ink)]">
            {locMeta.brandShort}
          </span>
          <span className="hidden xl:inline text-[11px] font-mono-telemetry text-[var(--ink-muted)] border-l border-[var(--ink-hairline)] pl-2">
            {locMeta.edition}
          </span>
        </button>

        {/* Integrated 2026 | 2027 Edition Switcher */}
        <div
          role="group"
          aria-label={t.topBar.editionSwitcherLabel}
          aria-busy={isSwitchingEdition}
          className="inline-flex items-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-0.5 backdrop-blur-md shrink-0"
        >
          {TOUR_YEARS.map((y) => {
            const isSelected = edition.year === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => onChangeEdition(y)}
                aria-pressed={isSelected}
                className="inline-flex items-center justify-center gap-1 min-w-[36px] sm:min-w-[44px] min-h-7 rounded-full px-1.5 sm:px-2.5 py-1 font-mono-telemetry text-[11px] font-medium tracking-[0.04em] text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{y}</span>
                {isSwitchingEdition && isSelected && (
                  <Loader2
                    className="h-2.5 w-2.5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeStage > 0 && (
          <button
            type="button"
            onClick={onGoOverview}
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-2.5 py-1.5 font-mono-telemetry text-[11px] uppercase tracking-[0.08em] text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer whitespace-nowrap shrink-0"
            title={locMeta.overviewTitle}
          >
            <span>{t.topBar.overview}</span>
            <kbd className="rounded border border-[var(--ink-hairline-strong)] px-1 text-[10px] text-[var(--ink-muted)]">
              0
            </kbd>
          </button>
        )}
      </div>

      {/* Center (hidden < xl): Quiet coordinate pill without misleading status dot */}
      <div
        title={t.topBar.geoHoverHint}
        className="hidden xl:flex items-center gap-2 rounded-full border border-[var(--ink-hairline)] bg-[var(--glass-paper)] px-3.5 py-1.5 backdrop-blur-md whitespace-nowrap shrink-0"
      >
        <Compass className="h-3.5 w-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
        <span
          ref={geoLabelRef}
          className="font-mono-telemetry text-[11px] tracking-[0.08em] text-[var(--ink-muted)] uppercase whitespace-nowrap"
        >
          {locMeta.geoDefaultLabel}
        </span>
      </div>

      {/* Right Cluster (4 clean items): Watchlist, Schedule Index, EN|中, Options Popover */}
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 shrink-0">
        {/* 1. Watchlist Pill */}
        <button
          type="button"
          onClick={() => onOpenIndex(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-2 sm:px-3 py-1.5 font-mono-telemetry text-[11px] text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer whitespace-nowrap shrink-0"
          aria-label={t.topBar.watchlistAria(watchlistCount)}
          title={t.topBar.watchlistTitle}
        >
          <Star
            className={`h-3.5 w-3.5 shrink-0 ${
              watchlistCount > 0
                ? 'fill-[var(--jaune)] text-[var(--ink)]'
                : 'text-[var(--ink-muted)]'
            }`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline text-[11px] font-medium">
            {t.topBar.watchlistLabel}
          </span>
          <span
            className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1 py-0.2 text-[10px] font-semibold tabular-nums ${
              watchlistCount > 0
                ? 'bg-[var(--jaune)] text-[var(--ink)]'
                : 'bg-[var(--paper-sunk)] text-[var(--ink-muted)]'
            }`}
          >
            {watchlistCount}
          </span>
        </button>

        {/* 2. Schedule Index Primary CTA */}
        <button
          type="button"
          onClick={() => onOpenIndex(false)}
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-2.5 sm:px-3.5 py-1.5 text-xs font-medium tracking-wide text-[var(--paper-elevated)] shadow-sm transition-colors hover:bg-[#2A2925] cursor-pointer whitespace-nowrap shrink-0"
          title={t.topBar.scheduleIndexTitle}
        >
          <ListFilter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{t.topBar.scheduleIndexShort}</span>
          <span className="hidden sm:inline">{t.topBar.scheduleIndex}</span>
          <kbd className="hidden md:inline-block rounded border border-white/25 px-1 font-mono-telemetry text-[10px] text-white/80">
            I
          </kbd>
        </button>

        {/* 3. Compact EN | 中 Language Toggle */}
        <div
          role="group"
          aria-label={t.topBar.languageSwitcherLabel}
          className="inline-flex items-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-0.5 backdrop-blur-md shrink-0"
        >
          <button
            type="button"
            lang="en"
            onClick={() => setLocale('en')}
            aria-pressed={locale === 'en'}
            className="min-w-[26px] min-h-7 rounded-full px-1.5 sm:px-2 py-1 font-mono-telemetry text-[11px] font-medium tracking-[0.04em] text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer whitespace-nowrap"
          >
            EN
          </button>
          <button
            type="button"
            lang="zh-CN"
            onClick={() => setLocale('zh-CN')}
            aria-pressed={locale === 'zh-CN'}
            aria-label="中文"
            title="中文"
            className="min-w-[26px] min-h-7 rounded-full px-1.5 sm:px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer whitespace-nowrap"
          >
            中
          </button>
        </div>

        {/* 4. Options Progressive-Disclosure Popover */}
        <div ref={optionsWrapRef} className="relative shrink-0">
          <button
            ref={optionsBtnRef}
            type="button"
            onClick={() => setOptionsOpen((v) => !v)}
            aria-expanded={optionsOpen}
            aria-controls={popoverId}
            aria-label={t.topBar.moreMenuAria}
            title={t.topBar.moreMenuAria}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2 sm:px-3 font-mono-telemetry text-[11px] font-medium backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
              optionsOpen
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-elevated)]'
                : 'border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">{t.topBar.moreMenuLabel}</span>
          </button>

          {optionsOpen && (
            <div
              id={popoverId}
              role="region"
              aria-label={t.topBar.moreMenuAria}
              className="tdf-popover absolute right-0 top-full mt-2 w-72 p-1.5 z-40"
            >
              {/* Dual Timezone Toggle */}
              <button
                type="button"
                onClick={onToggleDualTime}
                aria-pressed={showDualTime}
                title={t.topBar.dualTimeTitle}
                className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)] cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span className="truncate">{t.topBar.dualTimeToggleLabel(localTzAbbr)}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full border transition-colors ${
                    showDualTime
                      ? 'border-[var(--ink)] bg-[var(--jaune)]'
                      : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-sunk)]'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 rounded-full bg-[var(--ink)] transition-transform ${
                      showDualTime ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>

              <div className="my-1 h-px bg-[var(--ink-hairline)]" role="separator" />

              {/* Export Full 21-Stage Calendar (.ics) */}
              <button
                type="button"
                onClick={() => {
                  setOptionsOpen(false);
                  onExportFullIcs();
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)] cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                <span>{t.topBar.exportFullCalendarLabel}</span>
              </button>

              {/* Keyboard Shortcuts (?) */}
              <button
                type="button"
                onClick={() => {
                  setOptionsOpen(false);
                  onOpenShortcuts();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Keyboard className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span>{t.topBar.shortcutsLabel}</span>
                </span>
                <kbd className="rounded border border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono-telemetry text-[10px] text-[var(--ink-muted)]">
                  ?
                </kbd>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

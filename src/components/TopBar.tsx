import type { RefObject } from 'react';
import { CalendarPlus, Clock, ListFilter, Star } from 'lucide-react';
import { STAGES_2026 } from '../data/tdf2026';
import { useI18n } from '../i18n/I18nContext';
import { downloadFullTourIcs } from '../utils/icsExport';

interface TopBarProps {
  activeStage: number;
  watchlistCount: number;
  showDualTime: boolean;
  geoLabelRef: RefObject<HTMLSpanElement | null>;
  onGoOverview: () => void;
  onToggleDualTime: () => void;
  onOpenIndex: (watchlistOnly?: boolean) => void;
}

export function TopBar({
  activeStage,
  watchlistCount,
  showDualTime,
  geoLabelRef,
  onGoOverview,
  onToggleDualTime,
  onOpenIndex,
}: TopBarProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 sm:gap-3 px-3.5 py-3.5 sm:px-7 sm:py-5">
      {/* Brand + Overview return */}
      <div className="pointer-events-auto flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onGoOverview}
          className="group flex items-center gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-3 sm:px-3.5 py-1.5 backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer whitespace-nowrap shrink-0"
          aria-label={t.topBar.brandAriaLabel}
        >
          <span
            className="inline-block h-3 w-3 shrink-0 rounded-[2px] border border-[var(--ink)] bg-[var(--jaune)] transition-transform group-hover:scale-110"
            aria-hidden="true"
          />
          <span className="font-mono-telemetry text-xs font-semibold tracking-[0.12em] uppercase text-[var(--ink)]">
            {t.topBar.brandShort}
          </span>
          <span className="hidden xl:inline text-[11px] font-mono-telemetry text-[var(--ink-muted)] border-l border-[var(--ink-hairline)] pl-2">
            {t.topBar.edition}
          </span>
        </button>

        {activeStage > 0 && (
          <button
            type="button"
            onClick={onGoOverview}
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--glass-paper)] px-2.5 py-1.5 font-mono-telemetry text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0"
            title={t.topBar.overviewTitle}
          >
            <span>{t.topBar.overview}</span>
            <kbd className="rounded border border-[var(--ink-hairline-strong)] px-1 text-[10px]">
              0
            </kbd>
          </button>
        )}
      </div>

      {/* Live cartographic telemetry coordinate readout */}
      <div className="hidden lg:flex items-center gap-2 rounded-full border border-[var(--ink-hairline)] bg-[var(--glass-paper)] px-3.5 py-1.5 backdrop-blur-md whitespace-nowrap shrink-0">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--vert)] shrink-0" aria-hidden="true" />
        <span
          ref={geoLabelRef}
          className="font-mono-telemetry text-[11px] tracking-[0.1em] text-[var(--ink-muted)] uppercase whitespace-nowrap"
        >
          {t.app.geoDefaultLabel}
        </span>
      </div>

      {/* Right actions: Language, Timezone, Watchlist, Full ICS, Schedule Index */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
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
            className={`min-h-7 rounded-full px-2 sm:px-2.5 py-1 font-mono-telemetry text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap ${
              locale === 'en'
                ? 'bg-[var(--ink)] text-[var(--paper-elevated)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            lang="zh-CN"
            onClick={() => setLocale('zh-CN')}
            aria-pressed={locale === 'zh-CN'}
            className={`min-h-7 rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              locale === 'zh-CN'
                ? 'bg-[var(--ink)] text-[var(--paper-elevated)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="sm:hidden">中</span>
            <span className="hidden sm:inline">中文</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleDualTime}
          aria-pressed={showDualTime}
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono-telemetry text-[11px] uppercase tracking-[0.08em] backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            showDualTime
              ? 'border-[var(--ink)] bg-[var(--paper-elevated)] text-[var(--ink)]'
              : 'border-[var(--ink-hairline)] bg-[var(--glass-paper)] text-[var(--ink-muted)] hover:border-[var(--ink)]'
          }`}
          title={t.topBar.dualTimeTitle}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{showDualTime ? t.topBar.dualTimeBoth : t.topBar.dualTimeCestOnly}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenIndex(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-2.5 sm:px-3 py-1.5 font-mono-telemetry text-[11px] uppercase tracking-[0.08em] text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0"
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
          <span className="tabular-nums">{watchlistCount}</span>
        </button>

        <button
          type="button"
          onClick={() => downloadFullTourIcs(STAGES_2026, locale)}
          className="hidden sm:inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-2 text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer shrink-0"
          aria-label={t.topBar.exportIcsAria}
          title={t.topBar.exportIcsTitle}
        >
          <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onOpenIndex(false)}
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3 sm:px-3.5 py-1.5 text-xs font-medium tracking-wide text-[var(--paper-elevated)] shadow-sm transition-colors hover:bg-[#2A2925] cursor-pointer whitespace-nowrap shrink-0"
          title={t.topBar.scheduleIndexTitle}
        >
          <ListFilter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{t.topBar.scheduleIndexShort}</span>
          <span className="hidden sm:inline">{t.topBar.scheduleIndex}</span>
          <kbd className="hidden md:inline-block rounded border border-white/25 px-1 font-mono-telemetry text-[10px] text-white/80">
            I
          </kbd>
        </button>
      </div>
    </header>
  );
}

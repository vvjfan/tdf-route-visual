import { Minus, Plus, RotateCcw, RotateCw } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export interface CameraControlsHUDProps {
  hasUserOrbited: boolean;
  isTopDown: boolean;
  bearing?: number;
  zoom?: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotate: () => void;
  onResetNorth?: () => void;
  onSetTopDown?: (topDown: boolean) => void;
  onToggleTopDown: () => void;
  onResetCamera: () => void;
}

export function CameraControlsHUD({
  hasUserOrbited,
  isTopDown,
  bearing = 0,
  zoom,
  onZoomIn,
  onZoomOut,
  onRotate,
  onResetNorth,
  onSetTopDown,
  onToggleTopDown,
  onResetCamera,
}: CameraControlsHUDProps) {
  const { t } = useI18n();

  const handleSelect3D = () => {
    if (onSetTopDown) {
      onSetTopDown(false);
    } else if (isTopDown) {
      onToggleTopDown();
    }
  };

  const handleSelect2D = () => {
    if (onSetTopDown) {
      onSetTopDown(true);
    } else if (!isTopDown) {
      onToggleTopDown();
    }
  };

  const zoomSuffix = zoom !== undefined ? ` (${zoom.toFixed(1)}×)` : '';

  return (
    <aside
      aria-label={t.camera.controlsAria}
      className="pointer-events-none fixed right-3 top-[66px] sm:top-auto sm:right-7 sm:bottom-[120px] z-20 flex flex-col items-end gap-2"
    >
      {/* Frosted Swiss Toolbar */}
      <div className="pointer-events-auto flex flex-col sm:flex-row items-center gap-1 rounded-2xl sm:rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-1 backdrop-blur-md shadow-[0_14px_34px_-14px_rgba(17,17,16,0.24)]">
        {/* Interactive Compass Rose (points North relative to map bearing) */}
        <button
          type="button"
          onClick={onResetNorth ?? onRotate}
          aria-label={t.camera.compassAria(bearing)}
          title={t.camera.compassTitle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4.5 w-4.5 transition-transform duration-150 motion-reduce:transition-none"
            style={{ transform: `rotate(${-bearing}deg)` }}
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9.5"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.24"
              strokeWidth="1.2"
            />
            {/* North needle */}
            <polygon points="12,3.5 14.5,12 9.5,12" fill="#D62828" />
            {/* South needle */}
            <polygon points="12,20.5 14.5,12 9.5,12" fill="currentColor" fillOpacity="0.35" />
            <circle cx="12" cy="12" r="1.2" fill="#FAF8F4" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onRotate}
          aria-label={t.camera.rotateAria}
          title={t.camera.rotateTitle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span
          className="h-px w-5 sm:h-4 sm:w-px bg-[var(--ink-hairline)]"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onZoomIn}
          aria-label={t.camera.zoomInAria}
          title={`${t.camera.zoomInTitle}${zoomSuffix}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onZoomOut}
          aria-label={t.camera.zoomOutAria}
          title={`${t.camera.zoomOutTitle}${zoomSuffix}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span
          className="h-px w-5 sm:h-4 sm:w-px bg-[var(--ink-hairline)]"
          aria-hidden="true"
        />

        {/* Segmented 3D | 2D Mode Switch */}
        <div
          role="group"
          aria-label={t.camera.viewModeGroupAria}
          className="inline-flex flex-col sm:flex-row items-center rounded-full border border-[var(--ink-hairline)] bg-[var(--paper)]/85 p-0.5"
        >
          <button
            type="button"
            onClick={handleSelect3D}
            aria-pressed={!isTopDown}
            aria-label={t.camera.switchTo3dAria}
            title={t.camera.switchTo3dTitle}
            className="min-w-[28px] h-7 rounded-full px-2 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer"
          >
            {t.camera.mode3dLabel}
          </button>
          <button
            type="button"
            onClick={handleSelect2D}
            aria-pressed={isTopDown}
            aria-label={t.camera.switchTo2dAria}
            title={t.camera.switchTo2dTitle}
            className="min-w-[28px] h-7 rounded-full px-2 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer"
          >
            {t.camera.mode2dLabel}
          </button>
        </div>

        {hasUserOrbited && (
          <>
            <span
              className="h-px w-5 sm:h-4 sm:w-px bg-[var(--ink-hairline)]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onResetCamera}
              aria-label={t.camera.resetAria}
              title={t.camera.resetTitle}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-2 sm:px-3 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.camera.resetLabel}</span>
              <kbd className="hidden md:inline rounded border border-[var(--ink)]/30 px-1 text-[9px]">
                R
              </kbd>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

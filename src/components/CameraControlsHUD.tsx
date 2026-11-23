import { Compass, Layers, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react';

interface CameraControlsHUDProps {
  hasUserOrbited: boolean;
  isTopDown: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotate: () => void;
  onToggleTopDown: () => void;
  onResetCamera: () => void;
}

export function CameraControlsHUD({
  hasUserOrbited,
  isTopDown,
  onZoomIn,
  onZoomOut,
  onRotate,
  onToggleTopDown,
  onResetCamera,
}: CameraControlsHUDProps) {
  return (
    <aside
      aria-label="3D Map Camera Controls"
      className="pointer-events-none fixed right-3 top-[66px] sm:top-auto sm:right-7 sm:bottom-[120px] z-20 flex flex-col items-end gap-2"
    >
      {/* Subtle desktop gesture hint */}
      <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline)] bg-[var(--glass-paper)] px-3 py-1 backdrop-blur-md font-mono-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
        <Compass className="h-3 w-3 text-[var(--ink)]" aria-hidden="true" />
        <span>Drag Pan · Right-Drag / Ctrl+Drag Orbit 3D · Scroll Zoom</span>
      </div>

      {/* Frosted Swiss Toolbar */}
      <div className="pointer-events-auto flex flex-col sm:flex-row items-center gap-1 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-1 backdrop-blur-md shadow-[0_14px_34px_-14px_rgba(17,17,16,0.24)]">
        <button
          type="button"
          onClick={onZoomIn}
          aria-label="Zoom in map"
          title="Zoom In"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onZoomOut}
          aria-label="Zoom out map"
          title="Zoom Out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--paper-sunk)] cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onRotate}
          aria-label="Rotate map 45 degrees"
          title="Orbit 3D Bearing +45°"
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
          onClick={onToggleTopDown}
          aria-pressed={isTopDown}
          aria-label={isTopDown ? 'Switch to 3D alpine perspective' : 'Switch to 2D top-down view'}
          title={isTopDown ? 'Switch to 3D Alpine Tilt' : 'Top-Down Cartographic View'}
          className={`inline-flex h-8 items-center gap-1 rounded-full px-2.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            isTopDown
              ? 'bg-[var(--ink)] text-[var(--paper-elevated)]'
              : 'text-[var(--ink)] hover:bg-[var(--paper-sunk)]'
          }`}
        >
          <Layers className="h-3 w-3 hidden sm:inline" aria-hidden="true" />
          <span>{isTopDown ? '3D' : '2D'}</span>
        </button>

        {hasUserOrbited && (
          <>
            <span
              className="h-px w-5 sm:h-4 sm:w-px bg-[var(--ink-hairline)]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onResetCamera}
              aria-label="Reset camera to curated stage view (Key R)"
              title="Reset View (Key R)"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-2.5 sm:px-3 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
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

import { useEffect, useRef } from 'react';

export function CartographicCursor() {
  const reticleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const el = reticleRef.current;
    if (!el) return;

    let visible = false;
    let isDragging = false;

    const onDown = () => {
      isDragging = true;
      el.style.opacity = '0';
    };

    const onUp = () => {
      isDragging = false;
    };

    const onMove = (e: PointerEvent) => {
      if (isDragging) {
        el.style.opacity = '0';
        return;
      }
      const target = e.target as HTMLElement | null;
      const insideInteractive = Boolean(
        target?.closest('button, a, input, dialog, [role="button"], [role="slider"]'),
      );

      if (!visible) {
        visible = true;
        el.style.opacity = insideInteractive ? '0.2' : '0.75';
      } else {
        el.style.opacity = insideInteractive ? '0.2' : '0.75';
      }

      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) scale(${
        insideInteractive ? 1.45 : 1
      })`;
    };

    const onLeave = () => {
      visible = false;
      isDragging = false;
      el.style.opacity = '0';
    };

    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-10 -ml-3.5 -mt-3.5 h-7 w-7 opacity-0 transition-[opacity,transform] duration-150 ease-out hidden md:block"
    >
      <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
        <circle
          cx="14"
          cy="14"
          r="9"
          fill="none"
          stroke="#111110"
          strokeWidth="0.85"
          strokeOpacity="0.55"
        />
        <line x1="14" y1="1" x2="14" y2="7" stroke="#111110" strokeWidth="0.85" />
        <line x1="14" y1="21" x2="14" y2="27" stroke="#111110" strokeWidth="0.85" />
        <line x1="1" y1="14" x2="7" y2="14" stroke="#111110" strokeWidth="0.85" />
        <line x1="21" y1="14" x2="27" y2="14" stroke="#111110" strokeWidth="0.85" />
      </svg>
    </div>
  );
}

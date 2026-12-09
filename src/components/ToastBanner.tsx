import { Check } from 'lucide-react';

export interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-[114px] sm:bottom-[124px] left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)]"
    >
      {message && (
        <div
          key={message}
          className="toast-enter inline-flex items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3.5 py-1.5 text-[var(--paper-elevated)] shadow-[0_14px_34px_-12px_rgba(17,17,16,0.38)] font-mono-telemetry text-[11px] tracking-[0.03em]"
        >
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--jaune)] text-[var(--ink)]"
            aria-hidden="true"
          >
            <Check className="h-2.5 w-2.5 stroke-[2.6]" />
          </span>
          <span className="truncate">{message}</span>
        </div>
      )}
    </div>
  );
}

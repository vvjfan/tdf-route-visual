import { useEffect, useRef } from 'react';
import { Compass, Keyboard, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { attachLightDismiss, closeTopLayer } from '../utils/topLayer';

export interface ShortcutsModalProps {
  open: boolean;
  onRequestClose: () => void;
}

export function ShortcutsModal({ open, onRequestClose }: ShortcutsModalProps) {
  const { locale, t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        requestAnimationFrame(() => closeBtnRef.current?.focus());
      }
    } else if (dialog.open) {
      void closeTopLayer(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onRequestClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    const cleanupLightDismiss = attachLightDismiss(dialog, onRequestClose);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      cleanupLightDismiss();
    };
  }, [onRequestClose]);

  return (
    <dialog
      ref={dialogRef}
      className="tdf-modal tdf-modal--compact"
      aria-labelledby="shortcuts-modal-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 bg-[var(--jaune)] border border-[var(--ink)]"
            aria-hidden="true"
          />
          <h2
            id="shortcuts-modal-title"
            className={`font-serif-editorial tracking-tight text-[var(--ink)] truncate ${
              locale === 'zh-CN' ? 'text-xl sm:text-2xl leading-[1.2]' : 'text-2xl sm:text-[1.65rem] leading-none'
            }`}
          >
            {t.shortcuts.title}
          </h2>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onRequestClose}
          aria-label={t.shortcuts.closeAria}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Cheatsheet Body */}
      <div className="flex-1 overflow-y-auto swiss-scroll px-5 py-4 sm:px-6 sm:py-5 space-y-5">
        <section aria-labelledby="shortcuts-keyboard-heading">
          <div className="flex items-center gap-1.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-2.5">
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 id="shortcuts-keyboard-heading">{t.shortcuts.keyboardHeading}</h3>
          </div>
          <ul className="divide-y divide-[var(--ink-hairline)] rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)]/60">
            {t.shortcuts.keyboardItems.map((item) => (
              <li
                key={item.keys}
                className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
              >
                <span className="text-[var(--ink)]">{item.label}</span>
                <kbd className="shrink-0 rounded-md border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2 py-0.5 font-mono-telemetry text-[11px] font-semibold text-[var(--ink)] shadow-[0_1px_0_rgba(17,17,16,0.12)]">
                  {item.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="shortcuts-map-heading">
          <div className="flex items-center gap-1.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-2.5">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 id="shortcuts-map-heading">{t.shortcuts.mapHeading}</h3>
          </div>
          <ul className="divide-y divide-[var(--ink-hairline)] rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)]/60">
            {t.shortcuts.mapItems.map((item) => (
              <li
                key={item.keys}
                className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
              >
                <span className="text-[var(--ink)]">{item.label}</span>
                <kbd className="shrink-0 rounded-md border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2 py-0.5 font-mono-telemetry text-[11px] font-medium text-[var(--ink-muted)]">
                  {item.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </dialog>
  );
}

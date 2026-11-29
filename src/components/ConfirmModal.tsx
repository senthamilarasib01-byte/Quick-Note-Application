import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onCancel}
        aria-hidden="true"
        className="fixed inset-0 bg-[#25213A]/40 dark:bg-black/65 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#19162B] p-6 shadow-2xl animate-modal-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2
              id="confirm-modal-title"
              className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#25213A] dark:text-[#F3F1FC]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7B7499] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#5A5472] dark:text-[#ABA5C6]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/16 bg-white dark:bg-[#231E3A] px-4 text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC] hover:bg-[#F7F5FF] dark:hover:bg-[#2D274A] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7656E8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/note';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            className="animate-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#7656E8]/15 dark:border-[#B9A5FF]/18 bg-white dark:bg-[#1E1A33] p-3.5 shadow-xl shadow-[#25213A]/12 dark:shadow-black/50"
          >
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                isSuccess
                  ? 'bg-[#28B779]/12 text-[#28B779]'
                  : isError
                    ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                    : 'bg-[#7656E8]/12 text-[#7656E8] dark:text-[#B9A5FF]'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : isError ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <Info className="h-4 w-4" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#25213A] dark:text-[#F3F1FC]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#645E7E] dark:text-[#ABA5C6]">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#7B7499] hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

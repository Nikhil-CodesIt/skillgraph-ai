import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from "lucide-react";
import { useAppStore } from "../../app/store";

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "error"
              ? AlertCircle
              : toast.variant === "warning"
                ? AlertTriangle
                : Info;

        const accentClass =
          toast.variant === "success"
            ? "text-[var(--sg-success)]"
            : toast.variant === "error"
              ? "text-[var(--sg-danger)]"
              : toast.variant === "warning"
                ? "text-[var(--sg-warning)]"
                : "text-[var(--sg-primary)]";

        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-start gap-3 rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4 shadow-lg"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${accentClass}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--sg-text)]">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-[var(--sg-text-muted)]">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-[var(--sg-text-muted)] hover:bg-[var(--sg-surface-muted)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

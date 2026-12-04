import { AlertCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

export function SkeletonBlock({ className = "h-24 w-full" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-[var(--sg-surface-muted)] ${className}`}
    />
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4"
        >
          <SkeletonBlock className="h-4 w-1/3" />
          <SkeletonBlock className="h-4 w-1/4" />
          <SkeletonBlock className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function ErrorStateCard({
  title = "Unable to load data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-300 dark:border-red-900/60 bg-[var(--sg-surface)] p-6"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sg-danger)]" aria-hidden="true" />
        <div className="flex-1">
          <h3 className="text-base font-semibold text-[var(--sg-text)]">{title}</h3>
          <p className="mt-1 text-sm text-[var(--sg-text-muted)]">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Request
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--sg-border-strong)] bg-[var(--sg-surface)] p-8 text-center">
      <h3 className="text-base font-semibold text-[var(--sg-text)]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--sg-text-muted)]">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

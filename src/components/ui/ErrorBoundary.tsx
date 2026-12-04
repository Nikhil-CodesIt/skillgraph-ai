import { Component, type ErrorInfo, type ReactNode } from "react";
import { logger } from "../../utils/logger";

interface Props {
  children: ReactNode;
  routeName?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = {
    hasError: false,
    errorMessage: "",
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || "Unexpected rendering failure.",
    };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    logger.reportException(error, {
      route: this.props.routeName,
      componentStack: info.componentStack?.slice(0, 300),
    });
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-8 max-w-xl rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6"
        >
          <p className="text-xs font-semibold text-[var(--sg-danger)]">Application Error</p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--sg-text)]">
            Something went wrong while rendering this view
          </h2>
          <p className="mt-2 text-sm text-[var(--sg-text-muted)]">
            No stack traces are displayed for your security. You can retry loading this section or return to the dashboard.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: "" })}
              className="rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
            >
              Try Again
            </button>
            <a
              href="/"
              className="rounded-lg border border-[var(--sg-border)] px-4 py-2 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
            >
              Back to Home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Link } from "react-router-dom";

function ErrorPageShell({
  code,
  title,
  description,
}: {
  code: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--sg-bg)] px-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-8 text-center">
        <p className="font-mono text-sm font-bold text-[var(--sg-primary)]">HTTP {code}</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[var(--sg-text)]">{title}</h1>
        <p className="mt-2 text-sm text-[var(--sg-text-muted)]">{description}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
          >
            Go Home
          </Link>
          <Link
            to="/app/dashboard"
            className="rounded-lg border border-[var(--sg-border)] px-4 py-2 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
          >
            Open Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForbiddenPage() {
  return (
    <ErrorPageShell
      code="403"
      title="Access Restricted"
      description="Your current role does not have permission to view the Mentor/Admin console. Sign in as Prof. Meera Nair (Mentor) from the Auth page to inspect role-gated views."
    />
  );
}

export function NotFoundPage() {
  return (
    <ErrorPageShell
      code="404"
      title="Page Not Found"
      description="The route you requested does not exist or has moved."
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorPageShell
      code="500"
      title="Unexpected Service Error"
      description="A server error occurred while processing your request. Please retry shortly."
    />
  );
}

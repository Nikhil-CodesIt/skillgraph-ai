import { Link } from "react-router-dom";
import { useAppStore } from "../../app/store";

export function CookieConsentBanner() {
  const dismissed = useAppStore((s) => s.cookieBannerDismissed);
  const dismissCookieBanner = useAppStore((s) => s.dismissCookieBanner);

  if (dismissed) return null;

  return (
    <aside
      aria-label="Privacy and cookie notice"
      className="fixed bottom-4 left-4 z-40 max-w-sm rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4 shadow-lg"
    >
      <p className="text-xs font-semibold text-[var(--sg-text)]">Privacy &amp; Session Notice</p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-muted)]">
        SkillGraph AI holds session state in memory without advertising trackers. Resumes are sent to AI only after explicit consent.{" "}
        <Link to="/privacy" className="font-medium text-[var(--sg-primary)] underline">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={dismissCookieBanner}
          className="rounded-lg bg-[var(--sg-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
        >
          Acknowledge
        </button>
        <Link
          to="/privacy"
          className="rounded-lg border border-[var(--sg-border)] px-3 py-1.5 text-xs font-medium text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
        >
          Learn more
        </Link>
      </div>
    </aside>
  );
}

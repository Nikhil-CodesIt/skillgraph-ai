import { Link } from "react-router-dom";

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--sg-bg)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 sm:p-10">
        <Link to="/" className="text-xs font-semibold text-[var(--sg-primary)] hover:underline">
          ← Back to SkillGraph AI
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold text-[var(--sg-text)]">
          Privacy Policy (India DPDP Act &amp; GDPR Aligned)
        </h1>
        <p className="mt-2 text-xs text-[var(--sg-text-muted)]">Policy Version: dpdp-2026.1 · Effective December 2026</p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--sg-text-secondary)]">
          <section>
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">1. Purpose Limitation &amp; Data Minimization</h2>
            <p className="mt-1">
              SkillGraph AI collects only the technical skills, target career preference, and optional resume text you explicitly submit. Protected demographic attributes (gender, college tier, caste, location) are never used in skill-gap scoring.
            </p>
          </section>
          <section>
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">2. Explicit Consent for AI Resume Analysis</h2>
            <p className="mt-1">
              Resumes are never transmitted to third-party AI models unless you record explicit consent. Every request is proxied through our backend with prompt-injection boundaries and never exposes API keys to the browser.
            </p>
          </section>
          <section>
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">3. Data Principal Rights (Export &amp; Erasure)</h2>
            <p className="mt-1">
              Under India&apos;s Digital Personal Data Protection (DPDP) Act and GDPR, you may export a machine-readable JSON copy of your profile or delete your account and associated session records from Settings at any time.
            </p>
          </section>
          <section>
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">4. Data Retention</h2>
            <p className="mt-1">
              Demo sessions run in volatile browser memory. In production deployments, inactive student profiles and raw uploaded resumes are scheduled for automated deletion after 180 days of inactivity or immediately upon user erasure request.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--sg-bg)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 sm:p-10">
        <Link to="/" className="text-xs font-semibold text-[var(--sg-primary)] hover:underline">
          ← Back to SkillGraph AI
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold text-[var(--sg-text)]">Terms of Service</h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--sg-text-secondary)]">
          <p>
            SkillGraph AI provides career readiness guidance, transparent skill-gap calculations, and AI-assisted resume suggestions. All AI-generated outputs are labeled &ldquo;AI-generated. Verify before acting.&rdquo; and do not guarantee job placement.
          </p>
          <p>
            Users must only upload resumes and developer usernames they are authorized to analyze. Simulated opportunities and coding platform demo fixtures are clearly marked as Demo data and do not represent live employer offers.
          </p>
        </div>
      </div>
    </div>
  );
}

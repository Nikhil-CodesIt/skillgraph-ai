import { CheckCircle2, Database, Download, RefreshCw, Trash2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { Modal } from "../components/ui/Modal";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { testSupabaseConnection, type SupabaseConnectionStatus } from "../lib/supabase";
import { studentProfileService } from "../services";

export default function SettingsPage() {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sbTesting, setSbTesting] = useState(false);
  const [sbStatus, setSbStatus] = useState<SupabaseConnectionStatus | null>(null);
  const navigate = useNavigate();

  const currentUser = useAppStore((s) => s.currentUser);
  const theme = useAppStore((s) => s.theme);
  const locale = useAppStore((s) => s.locale);
  const featureFlags = useAppStore((s) => s.featureFlags);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setLocale = useAppStore((s) => s.setLocale);
  const updateFeatureFlag = useAppStore((s) => s.updateFeatureFlag);
  const resetSessionState = useAppStore((s) => s.resetSessionState);
  const pushToast = useAppStore((s) => s.pushToast);

  const { profile } = useWorkspaceAnalysis();
  const updateProfile = useUpdateProfileMutation();

  useEffect(() => {
    let active = true;
    const runInitialCheck = async () => {
      setSbTesting(true);
      const result = await testSupabaseConnection();
      if (active) {
        setSbStatus(result);
        setSbTesting(false);
      }
    };
    void runInitialCheck();
    return () => {
      active = false;
    };
  }, []);

  const handleTestSupabase = async () => {
    setSbTesting(true);
    const result = await testSupabaseConnection();
    setSbStatus(result);
    setSbTesting(false);
    pushToast({
      title: result.connected ? "Supabase connected" : "Supabase check failed",
      description: result.statusMessage,
      variant: result.connected ? "success" : "error",
    });
  };

  const handleExportData = async () => {
    if (!currentUser) return;
    const res = await studentProfileService.exportUserData(currentUser.id);
    if (!res.ok) return;

    const blob = new Blob([res.value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `skillgraph-export-${currentUser.id}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    pushToast({
      title: "Data export downloaded",
      description: "Your DPDP JSON archive has been saved locally.",
      variant: "success",
    });
  };

  const handleDeleteAccount = async () => {
    if (!currentUser) return;
    await studentProfileService.deleteAccount(currentUser.id);
    resetSessionState();
    setDeleteModalOpen(false);
    pushToast({
      title: "Account & session data deleted",
      description: "All in-memory records for this session have been erased.",
      variant: "info",
    });
    navigate("/");
  };

  const handleToggleAiConsent = async (checked: boolean) => {
    if (!profile) return;
    await updateProfile.mutateAsync({
      ...profile,
      consent: {
        ...profile.consent,
        aiResumeProcessingAccepted: checked,
        recordedAt: new Date().toISOString(),
      },
    });
    pushToast({
      title: checked ? "AI resume consent enabled" : "AI resume consent revoked",
      variant: "info",
    });
  };

  return (
    <WorkspaceLayout title="Settings & Privacy" breadcrumb="Workspace / Settings">
      <div className="space-y-6 max-w-3xl">
        {/* Appearance & Language */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
            Appearance &amp; Localization
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-[var(--sg-border)] p-4">
              <div>
                <p className="text-sm font-semibold text-[var(--sg-text)]">Theme</p>
                <p className="text-xs text-[var(--sg-text-muted)]">Current: {theme === "dark" ? "Dark Mode" : "Light Mode"}</p>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg border border-[var(--sg-border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
              >
                Switch to {theme === "light" ? "Dark" : "Light"}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[var(--sg-border)] p-4">
              <div>
                <p className="text-sm font-semibold text-[var(--sg-text)]">Language</p>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  {locale === "en" ? "English (India)" : "हिन्दी (Hindi)"}
                </p>
              </div>
              <select
                aria-label="Select interface language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as "en" | "hi")}
                className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--sg-text)]"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>
            </div>
          </div>
        </section>

        {/* Privacy & DPDP Controls */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
            Privacy, Consent &amp; Data Portability (DPDP Act)
          </h2>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            Manage explicit AI consent, export your data in JSON format, or permanently erase your session account.
          </p>

          <div className="mt-4 space-y-4">
            {profile ? (
              <label className="flex items-start gap-3 rounded-lg border border-[var(--sg-border)] p-4 text-sm">
                <input
                  type="checkbox"
                  checked={profile.consent.aiResumeProcessingAccepted}
                  onChange={(e) => void handleToggleAiConsent(e.target.checked)}
                  className="mt-1 h-4 w-4"
                />
                <span>
                  <strong className="block text-[var(--sg-text)]">Allow AI Resume Feedback Processing</strong>
                  <span className="text-xs text-[var(--sg-text-muted)]">
                    Last recorded: {new Date(profile.consent.recordedAt).toLocaleString()} ({profile.consent.policyVersion})
                  </span>
                </span>
              </label>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleExportData()}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--sg-border-strong)] px-4 py-2 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export My Data (JSON)
              </button>

              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs font-semibold text-[var(--sg-danger)] hover:bg-red-100 dark:hover:bg-red-950/70"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete My Account
              </button>
            </div>
          </div>
        </section>

        {/* Supabase Database & Auth Connection Verification */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#3478F6]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                Supabase Connection Diagnostics
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void handleTestSupabase()}
              disabled={sbTesting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3478F6] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sbTesting ? "animate-spin" : ""}`} aria-hidden="true" />
              {sbTesting ? "Testing..." : "Test Connection"}
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            Verifies environment-configured Supabase Auth, PostgREST, and application table readiness with in-memory session storage.
          </p>

          {sbStatus ? (
            <div
              role="status"
              className={`mt-4 space-y-3 rounded-lg border p-4 text-xs ${
                sbStatus.connected
                  ? "border-[#19B99A]/35 bg-[#19B99A]/10"
                  : "border-[#E05252]/40 bg-[#E05252]/10"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-[var(--sg-text)]">
                {sbStatus.connected ? (
                  <CheckCircle2 className="h-4 w-4 text-[#19B99A] shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 text-[#E05252] shrink-0" aria-hidden="true" />
                )}
                <span>{sbStatus.statusMessage}</span>
              </div>

              <dl className="grid grid-cols-1 gap-2 border-t border-[var(--sg-border)]/70 pt-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-md bg-[var(--sg-surface)]/80 px-3 py-1.5">
                  <dt className="text-[var(--sg-text-muted)]">Supabase URL</dt>
                  <dd className={`font-semibold ${sbStatus.urlConfigured ? "text-[#19B99A]" : "text-[#E05252]"}`}>
                    {sbStatus.urlConfigured ? "Configured" : "Missing"}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-md bg-[var(--sg-surface)]/80 px-3 py-1.5">
                  <dt className="text-[var(--sg-text-muted)]">Publishable Key</dt>
                  <dd className={`font-semibold ${sbStatus.publishableKeyConfigured ? "text-[#19B99A]" : "text-[#E05252]"}`}>
                    {sbStatus.publishableKeyConfigured ? "Configured" : "Missing"}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-md bg-[var(--sg-surface)]/80 px-3 py-1.5">
                  <dt className="text-[var(--sg-text-muted)]">Supabase Client</dt>
                  <dd className={`font-semibold ${sbStatus.connected ? "text-[#19B99A]" : "text-[#E05252]"}`}>
                    {sbStatus.connected ? "Connected" : "Failed"}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-md bg-[var(--sg-surface)]/80 px-3 py-1.5">
                  <dt className="text-[var(--sg-text-muted)]">Database Access</dt>
                  <dd className={`font-semibold ${sbStatus.databaseAccess ? "text-[#19B99A]" : "text-[#E05252]"}`}>
                    {sbStatus.databaseAccess ? "Working" : "Failed"}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-md bg-[var(--sg-surface)]/80 px-3 py-1.5 sm:col-span-2">
                  <dt className="text-[var(--sg-text-muted)]">Authentication</dt>
                  <dd
                    className={`font-semibold ${
                      sbStatus.authStatus === "Working"
                        ? "text-[#19B99A]"
                        : sbStatus.authStatus === "Failed"
                          ? "text-[#E05252]"
                          : "text-[var(--sg-text-muted)]"
                    }`}
                  >
                    {sbStatus.authStatus}
                    {sbStatus.latencyMs !== null ? ` · ${sbStatus.latencyMs}ms` : ""}
                  </dd>
                </div>
              </dl>

              {sbStatus.databaseError ? (
                <p className="font-mono text-[11px] text-[var(--sg-text-muted)]">
                  Database probe detail: {sbStatus.databaseError}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Service Feature Flags */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
            Service Adapter Feature Flags
          </h2>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            Toggle between real server-side proxies and simulated adapters.
          </p>
          <div className="mt-4 space-y-2.5 text-sm">
            {(
              [
                ["enableRealGeminiResume", "Use Real Server-Side Gemini Resume Analyzer"],
                ["enableRealGitHubProxy", "Use Real Server-Side GitHub Profile Proxy"],
                ["useSimulatedOpportunities", "Use Simulated Opportunities Feed"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-[var(--sg-border)] px-4 py-3">
                <span className="text-xs font-medium text-[var(--sg-text)]">{label}</span>
                <input
                  type="checkbox"
                  checked={featureFlags[key]}
                  onChange={(e) => updateFeatureFlag(key, e.target.checked)}
                  className="h-4 w-4"
                />
              </label>
            ))}
          </div>
        </section>
      </div>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        description="This immediately erases your profile, consent logs, and roadmap progress from this session."
      >
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleteModalOpen(false)}
            className="rounded-lg border border-[var(--sg-border)] px-4 py-2 text-xs font-semibold text-[var(--sg-text)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleDeleteAccount()}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Permanently Delete
          </button>
        </div>
      </Modal>
    </WorkspaceLayout>
  );
}

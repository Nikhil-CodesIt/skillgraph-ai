import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, GitBranch, Search } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { ErrorStateCard } from "../components/ui/States";
import { DEMO_PERSONAS } from "../mocks/fixtures";
import { devProfileService } from "../services";

const CodingStatsInputSchema = z.object({
  platform: z.enum(["leetcode", "codechef"]),
  handle: z.string().min(2, "Handle is required.").max(60),
  problemsSolved: z.number().int().min(0).max(10000),
  rating: z.number().int().min(0).max(4000),
  mediumHardRatio: z.number().min(0).max(100),
  contestCount: z.number().int().min(0).max(1000),
});

type CodingStatsValues = z.infer<typeof CodingStatsInputSchema>;

export default function DevProfilesPage() {
  const [ghUsername, setGhUsername] = useState("torvalds");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);

  const currentUser = useAppStore((s) => s.currentUser);
  const latestGitHub = useAppStore((s) => s.latestGitHubAnalysis);
  const codingStats = useAppStore((s) => s.codingStats);
  const setLatestGitHub = useAppStore((s) => s.setLatestGitHubAnalysis);
  const upsertCodingStats = useAppStore((s) => s.upsertCodingStats);
  const setCodingStats = useAppStore((s) => s.setCodingStats);
  const pushToast = useAppStore((s) => s.pushToast);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CodingStatsValues>({
    resolver: zodResolver(CodingStatsInputSchema),
    defaultValues: {
      platform: "leetcode",
      handle: "student_handle",
      problemsSolved: 120,
      rating: 1520,
      mediumHardRatio: 45,
      contestCount: 8,
    },
  });

  const handleAnalyzeGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    setGhError(null);
    setGhLoading(true);
    const res = await devProfileService.analyzeGitHub(ghUsername);
    setGhLoading(false);

    if (!res.ok) {
      setGhError(res.error.message);
      return;
    }
    setLatestGitHub(res.value);
    pushToast({
      title: `Fetched GitHub profile: ${res.value.username}`,
      description: `${res.value.publicRepos} public repos analyzed`,
      variant: "success",
    });
  };

  const handleSaveCodingStats = async (values: CodingStatsValues) => {
    const res = await devProfileService.saveCodingStats({
      ...values,
      verifiedMethod: "user_submitted",
      source: "simulated",
      updatedAt: new Date().toISOString(),
    });
    if (res.ok) {
      upsertCodingStats(res.value);
      pushToast({
        title: `${values.platform.toUpperCase()} stats saved`,
        variant: "success",
      });
    }
  };

  const loadDemoCodingStats = () => {
    const bundle =
      Object.values(DEMO_PERSONAS).find((b) => b.user.id === currentUser?.id) ?? DEMO_PERSONAS.aarav;
    if (bundle && bundle.codingStats.length > 0) {
      setCodingStats(bundle.codingStats);
      pushToast({ title: "Loaded demo coding platform stats", variant: "info" });
    } else if (DEMO_PERSONAS.aarav) {
      setCodingStats(DEMO_PERSONAS.aarav.codingStats);
      pushToast({ title: "Loaded Aarav's demo coding stats", variant: "info" });
    }
  };

  return (
    <WorkspaceLayout
      title="Developer Profiles"
      breadcrumb="Workspace / Phase 2 & 3 / GitHub & Competitive Programming"
    >
      <div className="space-y-8">
        {/* Live GitHub Analyzer */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                GitHub Public Profile &amp; Repository Analyzer
              </h2>
            </div>
            <DataSourceTag source="real" detail="Live GitHub REST API via /api/v1/github/profile/:username" />
          </div>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            Proxied through our server to keep optional GITHUB_TOKEN secrets off the browser and sanitize usernames.
          </p>

          <form onSubmit={handleAnalyzeGitHub} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sg-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={ghUsername}
                onChange={(e) => setGhUsername(e.target.value)}
                aria-label="GitHub username"
                placeholder="Enter any public GitHub username (e.g., gaearon, vercel)"
                className="w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] py-2 pl-9 pr-3 text-sm text-[var(--sg-text)]"
              />
            </div>
            <button
              type="submit"
              disabled={ghLoading}
              className="rounded-lg bg-[var(--sg-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)] disabled:opacity-60 whitespace-nowrap"
            >
              {ghLoading ? "Fetching GitHub..." : "Analyze GitHub Profile"}
            </button>
          </form>

          {ghError ? (
            <div className="mt-4">
              <ErrorStateCard title="GitHub lookup failed" message={ghError} />
            </div>
          ) : null}

          {latestGitHub ? (
            <div className="mt-6 space-y-5 border-t border-[var(--sg-border)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--sg-text)]">
                    {latestGitHub.displayName} (@{latestGitHub.username})
                  </h3>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--sg-text-muted)]">
                    {latestGitHub.publicRepos} public repos · {latestGitHub.totalStars} stars ·{" "}
                    {latestGitHub.followers} followers
                  </p>
                </div>
                <a
                  href={latestGitHub.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sg-primary)] hover:underline"
                >
                  Open on GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--sg-text)]">Detected Primary Languages</p>
                <p className="mt-1 text-xs text-[var(--sg-text-secondary)]">
                  {latestGitHub.topLanguages.length > 0
                    ? latestGitHub.topLanguages.map((l) => `${l.language} (${l.repoCount})`).join(" · ")
                    : "No primary language metadata in recent non-fork repositories"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {latestGitHub.recentRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4 hover:border-[var(--sg-primary)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--sg-text)]">
                        {repo.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--sg-text-muted)]">
                        ★ {repo.stars}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--sg-text-muted)]">
                      {repo.description || "No description provided."}
                    </p>
                    <p className="mt-2 text-[11px] text-[var(--sg-text-secondary)]">
                      {repo.language || "Mixed"} · Updated {new Date(repo.updatedAt).toLocaleDateString()}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* LeetCode & CodeChef Transparent Adapter */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                LeetCode &amp; CodeChef Profile Adapter (Phase 3)
              </h2>
              <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
                Architecture note: Neither LeetCode nor CodeChef provides a stable, unrestricted public REST API; automated scraping risks ToS violations. Submit verified self-reported stats or load demo fixtures below.
              </p>
            </div>
            <DataSourceTag source="simulated" detail="User-submitted or demo fixture adapter" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit(handleSaveCodingStats)}
              className="space-y-3 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4 lg:col-span-6"
              noValidate
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cp-platform" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Platform
                  </label>
                  <select
                    id="cp-platform"
                    {...register("platform")}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3 py-2 text-xs text-[var(--sg-text)]"
                  >
                    <option value="leetcode">LeetCode</option>
                    <option value="codechef">CodeChef</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cp-handle" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Handle
                  </label>
                  <input
                    id="cp-handle"
                    type="text"
                    {...register("handle")}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3 py-2 text-xs text-[var(--sg-text)]"
                  />
                  {errors.handle ? (
                    <p className="mt-1 text-[11px] text-[var(--sg-danger)]">{errors.handle.message}</p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="cp-solved" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Solved
                  </label>
                  <input
                    id="cp-solved"
                    type="number"
                    {...register("problemsSolved", { valueAsNumber: true })}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3 py-2 font-mono text-xs text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="cp-rating" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Rating
                  </label>
                  <input
                    id="cp-rating"
                    type="number"
                    {...register("rating", { valueAsNumber: true })}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3 py-2 font-mono text-xs text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="cp-contests" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Contests
                  </label>
                  <input
                    id="cp-contests"
                    type="number"
                    {...register("contestCount", { valueAsNumber: true })}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3 py-2 font-mono text-xs text-[var(--sg-text)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
                >
                  Save Submitted Stats
                </button>
                <button
                  type="button"
                  onClick={loadDemoCodingStats}
                  className="rounded-lg border border-[var(--sg-border-strong)] px-3 py-2 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
                >
                  Load Demo Stats
                </button>
              </div>
            </form>

            <div className="space-y-3 lg:col-span-6">
              {codingStats.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--sg-border-strong)] p-6 text-center text-xs text-[var(--sg-text-muted)]">
                  No LeetCode or CodeChef stats recorded yet. Submit your stats or click &ldquo;Load Demo Stats&rdquo;.
                </div>
              ) : (
                codingStats.map((stat) => (
                  <div
                    key={stat.platform}
                    className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold uppercase text-[var(--sg-text)]">
                        {stat.platform} · @{stat.handle}
                      </p>
                      <DataSourceTag source={stat.source} />
                    </div>
                    <p className="mt-2 font-mono text-xs tabular-nums text-[var(--sg-text-secondary)]">
                      {stat.problemsSolved} solved · Rating {stat.rating} · {stat.contestCount} contests ·{" "}
                      {stat.verifiedMethod === "user_submitted" ? "User submitted" : "Demo fixture"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}

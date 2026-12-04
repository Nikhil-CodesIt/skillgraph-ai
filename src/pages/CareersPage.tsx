import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard, ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { computeSkillGapAnalysis } from "../utils/skillGap";

export default function CareersPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const navigate = useNavigate();
  const pushToast = useAppStore((s) => s.pushToast);

  const { careers, profile, isLoading, isError, errorMessage, refetchAll } = useWorkspaceAnalysis();
  const updateProfile = useUpdateProfileMutation();

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(careers.map((c) => c.category)))],
    [careers]
  );

  const filteredCareers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return careers.filter((c) => {
      const matchesCat = category === "all" || c.category === category;
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.skills.some((s) => s.skillName.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [careers, category, query]);

  const handleSelectTarget = async (careerId: string, careerTitle: string) => {
    if (!profile) return;
    await updateProfile.mutateAsync({ ...profile, targetCareerId: careerId });
    pushToast({
      title: "Target career updated",
      description: `Recalculated skill gaps for ${careerTitle}.`,
      variant: "success",
    });
    navigate("/app/skill-gap");
  };

  return (
    <WorkspaceLayout
      title="Career Explorer"
      breadcrumb="Workspace / Career Tracks"
      primaryAction={<DataSourceTag source="simulated" detail="Curated ESCO / O*NET seed catalog" />}
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sg-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search careers or required skills (e.g., SQL, React, Python)..."
              aria-label="Search careers or skills"
              className="w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] py-2 pl-9 pr-3 text-sm text-[var(--sg-text)]"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--sg-surface-muted)] p-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  category === cat
                    ? "bg-[var(--sg-surface)] text-[var(--sg-text)] shadow-sm"
                    : "text-[var(--sg-text-muted)] hover:text-[var(--sg-text)]"
                }`}
              >
                {cat === "all" ? "All Tracks" : cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : isError ? (
          <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
        ) : filteredCareers.length === 0 ? (
          <EmptyStateCard
            title="No matching careers found"
            description="Try clearing your search query or switching category filters."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredCareers.map((career) => {
              const isTarget = profile?.targetCareerId === career.id;
              const previewMatch = profile
                ? computeSkillGapAnalysis(profile.skills, career).matchPercentage
                : null;

              return (
                <article
                  key={career.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[var(--sg-text-muted)]">
                          {career.category} · O*NET {career.onetCode} · {career.demandOutlook} Demand
                        </p>
                        <h2 className="mt-1 font-display text-lg font-bold text-[var(--sg-text)]">
                          {career.title}
                        </h2>
                      </div>
                      {previewMatch !== null ? (
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xl font-bold tabular-nums text-[var(--sg-primary)]">
                            {previewMatch}%
                          </p>
                          <p className="text-[11px] text-[var(--sg-text-muted)]">current match</p>
                        </div>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--sg-text-secondary)]">
                      {career.summary}
                    </p>

                    <p className="mt-3 text-xs text-[var(--sg-text-muted)]">
                      India Entry Compensation: <span className="font-semibold text-[var(--sg-text)]">{career.entrySalaryRangeInr}</span>
                    </p>

                    <div className="mt-4 border-t border-[var(--sg-border)] pt-4">
                      <p className="text-xs font-semibold text-[var(--sg-text)]">
                        Weighted Skill Requirements ({career.skills.length})
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-[var(--sg-text-secondary)]">
                        {career.skills.map((skill) => (
                          <li key={skill.skillId} className="flex items-center justify-between gap-2">
                            <span>
                              {skill.skillName}{" "}
                              <span className="text-[var(--sg-text-muted)]">
                                ({skill.requirementType === "required" ? "Required" : "Nice to have"})
                              </span>
                            </span>
                            <span className="font-mono tabular-nums text-[var(--sg-text-muted)]">
                              Target {skill.targetLevel}/4 · Wt {skill.importance}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--sg-border)] pt-4">
                    <DataSourceTag source={career.source} />
                    <button
                      type="button"
                      disabled={isTarget || updateProfile.isPending}
                      onClick={() => void handleSelectTarget(career.id, career.title)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                        isTarget
                          ? "border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 cursor-default"
                          : "bg-[var(--sg-primary)] text-white hover:bg-[var(--sg-primary-hover)]"
                      }`}
                    >
                      {isTarget ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Active Target Career
                        </>
                      ) : (
                        "Set as Target & Analyze"
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}

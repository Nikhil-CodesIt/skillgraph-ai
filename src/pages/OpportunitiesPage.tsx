import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard, ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { opportunitiesService } from "../services";

export default function OpportunitiesPage() {
  const [query, setQuery] = useState("");
  const [workMode, setWorkMode] = useState("all");
  const [opportunityType, setOpportunityType] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 4;

  const { profile, skills } = useWorkspaceAnalysis();

  const oppQuery = useQuery({
    queryKey: ["opportunities", query, workMode, opportunityType, page],
    queryFn: async () => {
      const res = await opportunitiesService.searchOpportunities({
        query,
        workMode,
        opportunityType,
        page,
        pageSize,
      });
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });

  const computeSkillFit = (requiredIds: string[]) => {
    if (!profile || requiredIds.length === 0) return 0;
    const studentMap = new Map(profile.skills.map((s) => [s.skillId, s.currentLevel]));
    const met = requiredIds.filter((id) => (studentMap.get(id) ?? 0) >= 2).length;
    return Math.round((met / requiredIds.length) * 100);
  };

  const skillNameMap = new Map(skills.map((s) => [s.id, s.name]));

  return (
    <WorkspaceLayout
      title="Matching Internships & Roles"
      breadcrumb="Workspace / Phase 2 / Opportunities Feed"
      primaryAction={<DataSourceTag source="simulated" detail="Provider-agnostic simulated job feed" />}
    >
      <div className="space-y-6">
        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sg-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search role title, company, or city..."
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] py-2 pl-9 pr-3 text-sm text-[var(--sg-text)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1 rounded-lg bg-[var(--sg-surface-muted)] p-1">
              {["all", "Remote", "Hybrid", "On-site"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setWorkMode(mode);
                    setPage(1);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    workMode === mode
                      ? "bg-[var(--sg-surface)] text-[var(--sg-text)] shadow-sm"
                      : "text-[var(--sg-text-muted)]"
                  }`}
                >
                  {mode === "all" ? "All Modes" : mode}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by opportunity type"
              value={opportunityType}
              onChange={(e) => {
                setOpportunityType(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs font-medium text-[var(--sg-text)]"
            >
              <option value="all">All Types</option>
              <option value="Internship">Internships</option>
              <option value="Full-Time Fresher">Full-Time Fresher</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {oppQuery.isLoading ? (
          <TableSkeleton rows={4} />
        ) : oppQuery.isError ? (
          <ErrorStateCard
            message={(oppQuery.error as Error).message}
            onRetry={() => void oppQuery.refetch()}
          />
        ) : !oppQuery.data || oppQuery.data.items.length === 0 ? (
          <EmptyStateCard
            title="No opportunities match these filters"
            description="Adjust your search query, work mode, or role type filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setWorkMode("all");
                  setOpportunityType("all");
                }}
                className="rounded-lg bg-[var(--sg-primary)] px-4 py-2 text-xs font-semibold text-white"
              >
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {oppQuery.data.items.map((opp) => {
              const fit = computeSkillFit(opp.requiredSkillIds);
              return (
                <article
                  key={opp.id}
                  className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs text-[var(--sg-text-muted)]">
                        {opp.company} · {opp.location} · {opp.workMode} · {opp.opportunityType}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-[var(--sg-text)]">
                        {opp.title}
                      </h2>
                      <p className="mt-1.5 text-xs text-[var(--sg-text-secondary)]">
                        Compensation: <span className="font-semibold">{opp.stipendOrCtc}</span> · Posted{" "}
                        {opp.postedAt} · Source: {opp.providerName}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="font-mono text-xl font-bold tabular-nums text-[var(--sg-primary)]">
                          {fit}%
                        </p>
                        <p className="text-[11px] text-[var(--sg-text-muted)]">skill fit (level ≥ 2)</p>
                      </div>
                      <DataSourceTag source={opp.source} />
                    </div>
                  </div>

                  <p className="mt-3 border-t border-[var(--sg-border)] pt-3 text-xs text-[var(--sg-text-muted)]">
                    Required skills:{" "}
                    {opp.requiredSkillIds.map((id) => skillNameMap.get(id) ?? id).join(" · ")}
                  </p>
                </article>
              );
            })}

            {/* Pagination */}
            <div className="flex items-center justify-between pt-2 text-xs text-[var(--sg-text-muted)]">
              <span className="font-mono tabular-nums">
                Page {oppQuery.data.page} of {oppQuery.data.totalPages} ({oppQuery.data.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={oppQuery.data.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--sg-border)] px-3 py-1.5 font-semibold text-[var(--sg-text)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button
                  type="button"
                  disabled={oppQuery.data.page >= oppQuery.data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--sg-border)] px-3 py-1.5 font-semibold text-[var(--sg-text)] disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}

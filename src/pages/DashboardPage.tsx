import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  GitBranch,
  Map as MapIcon,
  Sliders,
  Stethoscope,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppStore } from "../app/store";
import { SkillGapBarChart } from "../components/charts/SkillGapBarChart";
import { SkillGraphNetwork } from "../components/charts/SkillGraphNetwork";
import { SkillRadarChart } from "../components/charts/SkillRadarChart";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { AiInsightPanel } from "../components/skill-intel/AiInsightPanel";
import { AnimatedNumber } from "../components/skill-intel/AnimatedNumber";
import { getPriorityTierFromItem, PriorityBadge } from "../components/skill-intel/PriorityBadge";
import { PriorityDistributionChart } from "../components/skill-intel/PriorityDistributionChart";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard, ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useNotificationsQuery, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { t } from "../utils/i18n";

export default function DashboardPage() {
  const locale = useAppStore((s) => s.locale);
  const latestResume = useAppStore((s) => s.latestResumeAnalysis);
  const latestGitHub = useAppStore((s) => s.latestGitHubAnalysis);
  const {
    currentUser,
    profile,
    activeCareer,
    skillGapResult,
    roadmap,
    isLoading,
    isError,
    errorMessage,
    refetchAll,
  } = useWorkspaceAnalysis();

  useNotificationsQuery();

  const completedSteps = roadmap?.steps.filter((s) => s.status === "completed").length ?? 0;
  const totalSteps = roadmap?.steps.length ?? 0;
  const learningProgressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const remainingHours =
    roadmap?.steps
      .filter((s) => s.status !== "completed")
      .reduce((acc, s) => acc + s.estimatedHours, 0) ?? 0;

  const achievedCount = skillGapResult?.items.filter((i) => i.gap === 0).length ?? 0;
  const totalCompetencies = skillGapResult?.items.length ?? 0;
  const criticalGaps =
    skillGapResult?.rankedGaps.filter(
      (g) => getPriorityTierFromItem(g.gap, g.priorityScore) === "Critical"
    ) ?? [];

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const matchPct = skillGapResult?.matchPercentage ?? 0;
  const strokeOffset = circumference - (matchPct / 100) * circumference;

  return (
    <WorkspaceLayout
      title={locale === "en" ? "Career Intelligence Overview" : t(locale, "dashboardHeading")}
      subtitle="Skill readiness score, critical deficiencies, and active learning progress across your target role."
      breadcrumb={`Workspace > Overview > ${activeCareer?.title ?? "Select Role"}`}
      primaryAction={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/skill-gap"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap"
          >
            <span>Open Skill Gap Analysis</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
    >
      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
      ) : !profile || !activeCareer || !skillGapResult ? (
        <EmptyStateCard
          title="No target career selected"
          description="Complete onboarding or select a target role from Career Analysis to compute your weighted readiness score."
          action={
            <Link
              to="/onboarding"
              className="rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white"
            >
              Start Onboarding
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Target Career Role + Readiness Banner */}
          <section
            aria-label="Target career readiness summary"
            className="sg-card p-6"
          >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="flex items-center gap-5 lg:col-span-5">
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke="var(--sg-surface-muted)"
                      strokeWidth="9"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke={matchPct >= 75 ? "var(--sg-teal)" : "var(--sg-primary)"}
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-bold text-[var(--sg-text)]">
                      <AnimatedNumber value={matchPct} suffix="%" />
                    </span>
                    <span className="text-[10px] text-[var(--sg-text-muted)]">Readiness</span>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--sg-primary)]">
                    Target Career Role
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[var(--sg-text)]">
                    {activeCareer.title}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
                    {activeCareer.category} · O*NET {activeCareer.onetCode} ·{" "}
                    {activeCareer.entrySalaryRangeInr}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                    <Link
                      to="/app/careers"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--sg-primary)] hover:underline"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      Switch Career Role
                    </Link>
                    <DataSourceTag source="real" detail={skillGapResult.formulaSummary} />
                  </div>
                </div>
              </div>

              {/* 5 Core Overview Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
                <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--sg-text-muted)]">
                    Overall Skill Match
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-[var(--sg-primary)]">
                    <AnimatedNumber value={skillGapResult.matchPercentage} suffix="%" />
                  </p>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--sg-text-muted)]">
                    Core req: {skillGapResult.requiredMatchPercentage}%
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--sg-text-muted)]">
                    Critical Skill Gaps
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-danger)]">
                    {criticalGaps.length}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-[var(--sg-text-muted)]">
                    {skillGapResult.rankedGaps.length} total gaps ranked
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--sg-text-muted)]">
                    Requirements Met
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-teal)]">
                    {achievedCount}/{totalCompetencies}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                    Meeting industry bar
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--sg-text-muted)]">
                    Learning Progress
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-text)]">
                    {learningProgressPct}%
                  </p>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--sg-text-muted)]">
                    {completedSteps}/{totalSteps} · ~{remainingHours}h left
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contextual AI Insight Panel */}
          <AiInsightPanel
            result={skillGapResult}
            careerTitle={activeCareer.title}
            actionLabel="Open AI Skill Prescription"
            actionTo="/app/prescription"
          />

          {/* Compact Analytical Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="sg-card p-5 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                    Proficiency vs Required
                  </h2>
                  <p className="text-xs text-[var(--sg-text-muted)]">
                    Blue: current · Violet: target · Teal: achieved
                  </p>
                </div>
                <Link
                  to="/app/skill-gap"
                  className="text-xs font-semibold text-[#3478F6] hover:underline whitespace-nowrap"
                >
                  Calibrate →
                </Link>
              </div>
              <div className="mt-4">
                <SkillGapBarChart items={skillGapResult.items} />
              </div>
            </section>

            <section className="sg-card p-5 lg:col-span-4">
              <div className="border-b border-[var(--sg-border)] pb-3">
                <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                  Competency Radar
                </h2>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Hover axes to inspect exact proficiency delta
                </p>
              </div>
              <div className="mt-4">
                <SkillRadarChart items={skillGapResult.items} />
              </div>
            </section>

            <section className="space-y-5 lg:col-span-3">
              <div className="sg-card p-5">
                <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                  Gap Severity Breakdown
                </h2>
                <div className="mt-4">
                  <PriorityDistributionChart items={skillGapResult.items} />
                </div>
              </div>

              <div className="sg-card p-5">
                <div className="flex items-center justify-between border-b border-[var(--sg-border)] pb-3">
                  <h2 className="font-display text-sm font-bold text-[var(--sg-text)]">
                    Top Priority Queue
                  </h2>
                  <Link
                    to="/app/roadmap"
                    className="text-xs font-semibold text-[var(--sg-primary)] hover:underline"
                  >
                    Roadmap →
                  </Link>
                </div>

                {roadmap && roadmap.steps.length > 0 ? (
                  <ul className="mt-3 divide-y divide-[var(--sg-border)]">
                    {roadmap.steps.slice(0, 3).map((step) => (
                      <li key={step.id} className="flex items-start justify-between gap-2 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[var(--sg-text)]">
                            {step.priorityRank}. {step.skillName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--sg-text-muted)]">
                            {step.phase} ·{" "}
                            <span className="font-mono tabular-nums">{step.estimatedHours}h</span>
                          </p>
                        </div>
                        {step.status === "completed" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sg-teal)]" />
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          </div>

          {/* Evidence & Quick Modules Strip */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Link
              to="/app/skill-gap"
              className="sg-card flex items-center justify-between p-4 transition-colors hover:border-[var(--sg-primary)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--sg-text)]">Skill Gap Matrix</p>
                <p className="mt-0.5 text-[11px] text-[var(--sg-text-muted)]">
                  Sort, filter &amp; calibrate levels
                </p>
              </div>
              <Sliders className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
            </Link>

            <Link
              to="/app/prescription"
              className="sg-card flex items-center justify-between p-4 transition-colors hover:border-[var(--sg-violet)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--sg-text)]">AI Skill Prescription</p>
                <p className="mt-0.5 text-[11px] text-[var(--sg-text-muted)]">
                  Checkpoints, labs &amp; exercises
                </p>
              </div>
              <Stethoscope className="h-4 w-4 text-[var(--sg-violet)]" aria-hidden="true" />
            </Link>

            <Link
              to="/app/resume"
              className="sg-card flex items-center justify-between p-4 transition-colors hover:border-[var(--sg-primary)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--sg-text)]">Resume Analyzer</p>
                <p className="mt-0.5 text-[11px] text-[var(--sg-text-muted)]">
                  {latestResume ? `ATS Score: ${latestResume.atsReadinessScore}%` : "Run Gemini audit"}
                </p>
              </div>
              <FileText className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
            </Link>

            <Link
              to="/app/dev-profiles"
              className="sg-card flex items-center justify-between p-4 transition-colors hover:border-[var(--sg-teal)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--sg-text)]">GitHub Analysis</p>
                <p className="mt-0.5 text-[11px] text-[var(--sg-text-muted)]">
                  {latestGitHub
                    ? `@${latestGitHub.username} · ${latestGitHub.publicRepos} repos`
                    : "Verify public repositories"}
                </p>
              </div>
              <GitBranch className="h-4 w-4 text-[var(--sg-teal)]" aria-hidden="true" />
            </Link>
          </div>

          {/* Interactive Skill Dependency Graph */}
          <section className="sg-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                  Skill Dependency &amp; Growth Path Graph
                </h2>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Click any skill node to inspect priority score, current vs target level, and rationale.
                </p>
              </div>
              {skillGapResult.rankedGaps[0] ? (
                <PriorityBadge
                  tier={getPriorityTierFromItem(
                    skillGapResult.rankedGaps[0].gap,
                    skillGapResult.rankedGaps[0].priorityScore
                  )}
                />
              ) : null}
            </div>
            <SkillGraphNetwork
              studentName={currentUser?.fullName || "Student"}
              careerTitle={activeCareer.title}
              items={skillGapResult.items}
            />
          </section>
        </div>
      )}
    </WorkspaceLayout>
  );
}

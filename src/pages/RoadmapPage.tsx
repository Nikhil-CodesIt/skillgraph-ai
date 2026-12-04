import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FolderGit2,
  GitMerge,
  Layers,
  PlayCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../app/store";
import { SkillGraphNetwork } from "../components/charts/SkillGraphNetwork";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { AnimatedNumber } from "../components/skill-intel/AnimatedNumber";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard, ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import type { RoadmapStepStatus } from "../types/domain";
import { t } from "../utils/i18n";
import { evaluatePrerequisites, getShortSkillLabel } from "../utils/prescriptionEngine";

export default function RoadmapPage() {
  const [phaseFilter, setPhaseFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"timeline" | "dependencies">("timeline");

  const locale = useAppStore((s) => s.locale);
  const setRoadmapStepStatus = useAppStore((s) => s.setRoadmapStepStatus);
  const pushToast = useAppStore((s) => s.pushToast);

  const {
    currentUser,
    profile,
    activeCareer,
    skillGapResult,
    roadmap,
    learningStages,
    projectRecommendations,
    isLoading,
    isError,
    errorMessage,
    refetchAll,
  } = useWorkspaceAnalysis();

  const filteredSteps = useMemo(() => {
    if (!roadmap) return [];
    if (phaseFilter === "all") return roadmap.steps;
    return roadmap.steps.filter((s) => s.phase === phaseFilter);
  }, [roadmap, phaseFilter]);

  const completedCount = roadmap?.steps.filter((s) => s.status === "completed").length ?? 0;
  const activeCount = roadmap?.steps.filter((s) => s.status === "in_progress").length ?? 0;
  const upcomingCount = roadmap?.steps.filter((s) => s.status === "not_started").length ?? 0;
  const totalCount = roadmap?.steps.length ?? 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const totalHours = roadmap?.steps.reduce((acc, s) => acc + s.estimatedHours, 0) ?? 0;
  const remainingHours =
    roadmap?.steps
      .filter((s) => s.status !== "completed")
      .reduce((acc, s) => acc + s.estimatedHours, 0) ?? 0;

  const handleStatusChange = (stepId: string, skillName: string, status: RoadmapStepStatus) => {
    setRoadmapStepStatus(stepId, status);
    pushToast({
      title: `${skillName} marked ${status.replace("_", " ")}`,
      variant: status === "completed" ? "success" : "info",
    });
  };

  return (
    <WorkspaceLayout
      title={t(locale, "roadmapHeading")}
      subtitle="Sequenced learning stages, skill dependencies, practical milestones, and live completion tracking."
      breadcrumb={`Workspace > Learning Roadmap > ${roadmap?.careerTitle ?? ""}`}
      primaryAction={
        <div className="flex flex-wrap items-center gap-2">
          <DataSourceTag source="simulated" detail="Deterministic roadmap from skill gaps" />
          <Link
            to="/app/prescription"
            className="rounded-lg bg-[#3478F6] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2564DB] whitespace-nowrap"
          >
            Open AI Prescriptions
          </Link>
        </div>
      }
    >
      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
      ) : !roadmap || roadmap.steps.length === 0 ? (
        <EmptyStateCard
          title="No roadmap steps generated"
          description="Select a target career and calibrate your skills to build a personalized learning sequence."
        />
      ) : (
        <div className="space-y-6">
          {/* Summary & Completion Progress */}
          <section className="sg-card p-6">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold text-[var(--sg-primary)]">
                  Recommended Learning Sequence
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--sg-text)]">
                  {roadmap.careerTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-muted)]">
                  Ordered by weighted priority score and prerequisite dependencies so foundational
                  skills are mastered before advanced tooling.
                </p>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)]">
                  <div
                    className="h-full rounded-full bg-[#19B99A] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-[var(--sg-text-muted)]">
                  <span className="font-mono font-semibold tabular-nums text-[var(--sg-teal)]">
                    <AnimatedNumber value={pct} suffix="% Complete" />
                  </span>
                  <span className="font-mono tabular-nums">
                    ~{remainingHours}h remaining of {totalHours}h total
                  </span>
                </div>
              </div>

              {/* Status Distinction Counters */}
              <div className="grid grid-cols-3 gap-3 lg:col-span-6">
                <div className="rounded-lg border border-[#19B99A]/30 bg-[#19B99A]/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F8A72] dark:text-[#6EE7D3]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Completed</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--sg-text)]">
                    {completedCount}
                  </p>
                </div>

                <div className="rounded-lg border border-[#3478F6]/30 bg-[#3478F6]/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2258BF] dark:text-[#93C5FD]">
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Active</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--sg-text)]">
                    {activeCount}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--sg-text-muted)]">
                    <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upcoming</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--sg-text)]">
                    {upcomingCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Stage Filter & View Mode Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sg-border)] pt-4">
              <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--sg-surface-muted)] p-1">
                {["all", "Foundation", "Core Fluency", "Production Proof"].map((phase) => (
                  <button
                    key={phase}
                    type="button"
                    onClick={() => setPhaseFilter(phase)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      phaseFilter === phase
                        ? "bg-[var(--sg-surface)] text-[var(--sg-text)] shadow-xs"
                        : "text-[var(--sg-text-muted)] hover:text-[var(--sg-text)]"
                    }`}
                  >
                    {phase === "all" ? "All Stages" : phase}
                  </button>
                ))}
              </div>

              <div className="flex gap-1 rounded-lg bg-[var(--sg-surface-muted)] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("timeline")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === "timeline"
                      ? "bg-[#101D3A] text-white dark:bg-[#3478F6]"
                      : "text-[var(--sg-text-muted)]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Interactive Timeline</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("dependencies")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === "dependencies"
                      ? "bg-[#101D3A] text-white dark:bg-[#3478F6]"
                      : "text-[var(--sg-text-muted)]"
                  }`}
                >
                  <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dependency Graph</span>
                </button>
              </div>
            </div>
          </section>

          {/* Curriculum Stages Strip */}
          {learningStages.length > 0 ? (
            <section className="sg-card p-5" aria-label="Curriculum stage progression">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--sg-text-muted)]">
                Role Progression Stages ({learningStages.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {learningStages.map((stage) => {
                  const isDone = stage.status === "Completed";
                  const isActive = stage.status === "Current Focus";
                  return (
                    <div
                      key={stage.stageNumber}
                      className={`rounded-lg border p-3 ${
                        isDone
                          ? "border-[#19B99A]/40 bg-[#19B99A]/8"
                          : isActive
                            ? "border-[#3478F6]/50 bg-[#3478F6]/8"
                            : "border-[var(--sg-border)] bg-[var(--sg-bg)]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className={`font-semibold ${
                            isDone
                              ? "text-[var(--sg-teal)]"
                              : isActive
                                ? "text-[var(--sg-primary)]"
                                : "text-[var(--sg-text-muted)]"
                          }`}
                        >
                          {stage.status}
                        </span>
                        <span className="font-mono tabular-nums text-[var(--sg-text-muted)]">
                          ~{stage.estimatedHours}h
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-[var(--sg-text)]">{stage.title}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {viewMode === "dependencies" && activeCareer && skillGapResult ? (
            <section className="sg-card p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                  Skill Dependency &amp; Learning Order Graph
                </h2>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Dashed arrows trace the optimal dependency order across weak competencies.
                </p>
              </div>
              <SkillGraphNetwork
                studentName={currentUser?.fullName || "Student"}
                careerTitle={activeCareer.title}
                items={skillGapResult.items}
              />
            </section>
          ) : (
            /* Interactive Timeline */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="relative space-y-4 lg:col-span-8" aria-label="Learning milestone timeline">
                {filteredSteps.map((step, idx) => {
                  const isCompleted = step.status === "completed";
                  const isActive = step.status === "in_progress";
                  const prereqCheck = profile
                    ? evaluatePrerequisites(step.skillId, step.skillName, profile.skills)
                    : null;

                  const cardAccent = isCompleted
                    ? "border-[#19B99A]/45 bg-[#FFFFFF] dark:bg-[#101D3A]"
                    : isActive
                      ? "border-[#3478F6] bg-[#FFFFFF] dark:bg-[#101D3A]"
                      : "border-[var(--sg-border)] bg-[#FFFFFF]/90 dark:bg-[#101D3A]/90";

                  const badgeClasses = isCompleted
                    ? "bg-[#19B99A]/12 text-[#0F8A72] dark:text-[#6EE7D3]"
                    : isActive
                      ? "bg-[#3478F6]/12 text-[#2258BF] dark:text-[#93C5FD]"
                      : "bg-[var(--sg-surface-muted)] text-[var(--sg-text-muted)]";

                  return (
                    <article
                      key={step.id}
                      className={`relative rounded-xl border p-5 sm:p-6 transition-colors ${cardAccent}`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-[var(--sg-primary)]">
                              Step {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span aria-hidden="true" className="text-[var(--sg-text-muted)]">·</span>
                            <span className="text-[var(--sg-text-muted)]">{step.phase}</span>
                            <span aria-hidden="true" className="text-[var(--sg-text-muted)]">·</span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[var(--sg-text-muted)]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              ~{step.estimatedHours}h
                            </span>
                            <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${badgeClasses}`}>
                              {isCompleted ? "Completed" : isActive ? "Active Focus" : "Upcoming"}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-[var(--sg-text)]">
                            {step.skillName}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label htmlFor={`status-${step.id}`} className="sr-only">
                            Status for {step.skillName}
                          </label>
                          <select
                            id={`status-${step.id}`}
                            value={step.status}
                            onChange={(e) =>
                              handleStatusChange(
                                step.id,
                                step.skillName,
                                e.target.value as RoadmapStepStatus
                              )
                            }
                            className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--sg-text)]"
                          >
                            <option value="not_started">Upcoming</option>
                            <option value="in_progress">Active</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-[var(--sg-text-secondary)]">
                        <strong className="text-[var(--sg-text)]">Milestone Deliverable: </strong>
                        {step.milestoneDeliverable}
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--sg-text-muted)]">
                        <strong>Sequence Reasoning: </strong>
                        {step.reasoning}
                      </p>

                      {prereqCheck && prereqCheck.prerequisites.length > 0 ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--sg-border)] pt-3 text-[11px]">
                          <span className="font-semibold text-[var(--sg-text-muted)]">
                            Dependencies:
                          </span>
                          {prereqCheck.prerequisites.map((pre) => (
                            <span
                              key={pre.concept}
                              className={`rounded border px-2 py-0.5 ${
                                pre.met
                                  ? "border-[#19B99A]/35 bg-[#19B99A]/10 text-[#0F8A72] dark:text-[#6EE7D3]"
                                  : "border-[#E9A23B]/35 bg-[#E9A23B]/10 text-[#B87414] dark:text-[#FCD38D]"
                              }`}
                            >
                              {pre.met ? "✓ " : "○ "}
                              {pre.concept}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3 border-t border-[var(--sg-border)] pt-3">
                        <p className="text-xs font-semibold text-[var(--sg-text)]">
                          Curated Learning Resources
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {step.resources.map((res) => (
                            <li key={res.url}>
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--sg-primary)] hover:border-[var(--sg-primary)]"
                              >
                                <span>
                                  {res.title} ({res.provider})
                                </span>
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Right Column: Linked Capstone Projects */}
              <aside className="space-y-4 lg:col-span-4">
                <div className="sg-card p-5">
                  <div className="flex items-center gap-2 border-b border-[var(--sg-border)] pb-3">
                    <FolderGit2 className="h-4 w-4 text-[var(--sg-violet)]" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                      Milestone Portfolio Projects
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {projectRecommendations.slice(0, 4).map((proj) => (
                      <div
                        key={proj.id}
                        className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[var(--sg-violet)]">
                            {proj.difficulty}
                          </span>
                          <span className="font-mono tabular-nums text-[var(--sg-text-muted)]">
                            ~{proj.estimatedHours}h
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-[var(--sg-text)]">{proj.title}</p>
                        <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                          Skills: {proj.requiredSkills.map(getShortSkillLabel).join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/app/prescription"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-[var(--sg-border-strong)] px-3 py-2 text-xs font-semibold text-[var(--sg-text)] hover:border-[var(--sg-primary)]"
                  >
                    Track Projects &amp; Exercises →
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      )}
    </WorkspaceLayout>
  );
}

import {
  ArrowDownUp,
  ArrowRight,
  Briefcase,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../app/store";
import { SkillGapBarChart } from "../components/charts/SkillGapBarChart";
import { SkillGraphNetwork } from "../components/charts/SkillGraphNetwork";
import { SkillRadarChart } from "../components/charts/SkillRadarChart";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { AiInsightPanel } from "../components/skill-intel/AiInsightPanel";
import { AnimatedNumber } from "../components/skill-intel/AnimatedNumber";
import {
  getPriorityTierFromItem,
  PriorityBadge,
  type PriorityTier,
} from "../components/skill-intel/PriorityBadge";
import { PriorityDistributionChart } from "../components/skill-intel/PriorityDistributionChart";
import { SkillComparisonBar } from "../components/skill-intel/SkillComparisonBar";
import { SkillGapHeatmap } from "../components/skill-intel/SkillGapHeatmap";
import { SkillProficiencyCard } from "../components/skill-intel/SkillProficiencyCard";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard, ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { skillGapService } from "../services";
import { t } from "../utils/i18n";

type MatrixFilter = "all" | PriorityTier;
type MatrixSortField = "priority" | "gap" | "importance" | "name";
type ViewTab = "overview" | "matrix" | "visualizations" | "recommendations";

export default function SkillGapPage() {
  const locale = useAppStore((s) => s.locale);
  const pushToast = useAppStore((s) => s.pushToast);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>("all");
  const [matrixSearch, setMatrixSearch] = useState("");
  const [sortField, setSortField] = useState<MatrixSortField>("priority");
  const [sortAsc, setSortAsc] = useState(false);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState<Date>(() => new Date());

  const [question, setQuestion] = useState(
    "How should I close my top two skill gaps in the next 4 weeks?"
  );
  const [aiResponse, setAiResponse] = useState<{
    answer: string;
    promptVersion: string;
    disclaimer: string;
    source: "real" | "simulated";
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const {
    currentUser,
    careers,
    baseProfile,
    profile,
    activeCareer,
    skillGapResult,
    isLoading,
    isError,
    errorMessage,
    refetchAll,
  } = useWorkspaceAnalysis();

  const updateProfile = useUpdateProfileMutation();

  const handleCareerChange = async (nextCareerId: string) => {
    if (!baseProfile) return;
    await updateProfile.mutateAsync({ ...baseProfile, targetCareerId: nextCareerId });
    setLastAnalyzedAt(new Date());
    const chosen = careers.find((c) => c.id === nextCareerId);
    if (chosen) {
      pushToast({
        title: `Switched target career to ${chosen.title}`,
        variant: "info",
      });
    }
  };

  const handleSkillLevelChange = async (skillId: string, nextLevel: number) => {
    if (!baseProfile) return;
    const now = new Date().toISOString();
    const existing = baseProfile.skills.find((s) => s.skillId === skillId);
    const updatedSkills = existing
      ? baseProfile.skills.map((s) =>
          s.skillId === skillId ? { ...s, currentLevel: nextLevel, updatedAt: now } : s
        )
      : [...baseProfile.skills, { skillId, currentLevel: nextLevel, updatedAt: now }];

    await updateProfile.mutateAsync({ ...baseProfile, skills: updatedSkills });
    setLastAnalyzedAt(new Date());
  };

  const handleReanalyze = () => {
    refetchAll();
    setLastAnalyzedAt(new Date());
    pushToast({
      title: "Skill gap profile re-analyzed",
      description: "Weighted scores, gap matrix, and priority rankings updated.",
      variant: "success",
    });
  };

  const handleAskAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !skillGapResult || !profile) return;
    if (!question.trim()) return;

    setAiLoading(true);
    setAiError(null);

    const res = await skillGapService.askCareerAssistant({
      question: question.trim(),
      targetCareerTitle: activeCareer.title,
      matchPercentage: skillGapResult.matchPercentage,
      topGaps: skillGapResult.rankedGaps.slice(0, 6).map((g) => ({
        skillName: g.skillName,
        currentLevel: g.currentLevel,
        targetLevel: g.targetLevel,
        importance: g.importance,
      })),
      consentRecorded: true,
    });

    setAiLoading(false);
    if (!res.ok) {
      setAiError(res.error.message);
      pushToast({
        title: "Career Assistant Error",
        description: res.error.message,
        variant: "error",
      });
      return;
    }
    setAiResponse(res.value);
  };

  const metrics = useMemo(() => {
    if (!skillGapResult) return null;
    const count = Math.max(1, skillGapResult.items.length);
    const avgCurrent = Number(
      (skillGapResult.items.reduce((sum, i) => sum + i.currentLevel, 0) / count).toFixed(1)
    );
    const avgRequired = Number(
      (skillGapResult.items.reduce((sum, i) => sum + i.targetLevel, 0) / count).toFixed(1)
    );
    const criticalCount = skillGapResult.rankedGaps.filter(
      (g) => getPriorityTierFromItem(g.gap, g.priorityScore) === "Critical"
    ).length;

    return {
      avgCurrent,
      avgRequired,
      missingCount: skillGapResult.rankedGaps.length,
      criticalCount,
    };
  }, [skillGapResult]);

  const filteredMatrixItems = useMemo(() => {
    if (!skillGapResult) return [];
    const q = matrixSearch.trim().toLowerCase();
    const list = skillGapResult.items.filter((item) => {
      const tier = getPriorityTierFromItem(item.gap, item.priorityScore);
      const matchesTier = matrixFilter === "all" || tier === matrixFilter;
      const matchesSearch = !q || item.skillName.toLowerCase().includes(q);
      return matchesTier && matchesSearch;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "priority") cmp = a.priorityScore - b.priorityScore;
      else if (sortField === "gap") {
        const gapA = a.targetLevel > 0 ? a.gap / a.targetLevel : 0;
        const gapB = b.targetLevel > 0 ? b.gap / b.targetLevel : 0;
        cmp = gapA - gapB;
      } else if (sortField === "importance") cmp = a.importance - b.importance;
      else cmp = a.skillName.localeCompare(b.skillName);

      return sortAsc ? cmp : -cmp;
    });
  }, [skillGapResult, matrixFilter, matrixSearch, sortField, sortAsc]);

  const priorityGroups = useMemo(() => {
    if (!skillGapResult) {
      return { Critical: [], High: [], Medium: [], Achieved: [] };
    }
    const critical = skillGapResult.items.filter(
      (i) => getPriorityTierFromItem(i.gap, i.priorityScore) === "Critical"
    );
    const high = skillGapResult.items.filter(
      (i) => getPriorityTierFromItem(i.gap, i.priorityScore) === "High"
    );
    const medium = skillGapResult.items.filter((i) => {
      const tier = getPriorityTierFromItem(i.gap, i.priorityScore);
      return tier === "Medium" || tier === "Low";
    });
    const achieved = skillGapResult.items.filter((i) => i.gap === 0);
    return { Critical: critical, High: high, Medium: medium, Achieved: achieved };
  }, [skillGapResult]);

  const toggleSort = (field: MatrixSortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === "name");
    }
  };

  return (
    <WorkspaceLayout
      title={t(locale, "skillGapHeading")}
      subtitle="Diagnose current skill proficiency against industry requirements, inspect the weighted gap matrix, and launch AI prescriptions."
      breadcrumb="Workspace > Career Intelligence > Skill Gap Analysis"
      primaryAction={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReanalyze}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--sg-border-strong)] bg-[var(--sg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--sg-text)] transition-colors hover:border-[var(--sg-primary)] whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--sg-primary)]" aria-hidden="true" />
            <span>Re-analyze</span>
          </button>
          <Link
            to="/app/prescription"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate Prescription</span>
          </Link>
        </div>
      }
    >
      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
      ) : !profile || !activeCareer || !skillGapResult || !metrics ? null : (
        <div className="space-y-6">
          {/* A. CAREER PROFILE HEADER */}
          <section
            aria-label="Career profile context"
            className="sg-card p-5 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sg-text-muted)]">
                  <span>{activeCareer.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>O*NET {activeCareer.onetCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Analyzed{" "}
                    <span className="font-mono tabular-nums">
                      {lastAnalyzedAt.toLocaleDateString()} {lastAnalyzedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--sg-text)]">
                  Target Role: {activeCareer.title}
                </h2>
                <p className="text-xs text-[var(--sg-text-secondary)]">
                  Experience Baseline: <strong className="text-[var(--sg-text)]">{profile.educationSummary}</strong> ·{" "}
                  {profile.headline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
                  <label htmlFor="target-career-select" className="sr-only">
                    Select target career
                  </label>
                  <select
                    id="target-career-select"
                    value={activeCareer.id}
                    onChange={(e) => void handleCareerChange(e.target.value)}
                    className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs font-semibold text-[var(--sg-text)]"
                  >
                    {careers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <DataSourceTag source="real" detail={skillGapResult.formulaSummary} />
              </div>
            </div>
          </section>

          {/* B. CAREER READINESS OVERVIEW */}
          <section
            aria-label="Career readiness metrics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="sg-card p-4">
              <p className="text-xs text-[var(--sg-text-muted)]">Overall Skill Match</p>
              <p className="mt-1.5 text-2xl font-bold text-[var(--sg-primary)]">
                <AnimatedNumber value={skillGapResult.matchPercentage} suffix="%" />
              </p>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--sg-text-muted)]">
                Core req: {skillGapResult.requiredMatchPercentage}%
              </p>
            </div>

            <div className="sg-card p-4">
              <p className="text-xs text-[var(--sg-text-muted)]">Current Proficiency</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-text)]">
                {metrics.avgCurrent} / 4.0
              </p>
              <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                Mean across {skillGapResult.items.length} skills
              </p>
            </div>

            <div className="sg-card p-4">
              <p className="text-xs text-[var(--sg-text-muted)]">Required Proficiency</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-violet)]">
                {metrics.avgRequired} / 4.0
              </p>
              <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                Industry benchmark avg
              </p>
            </div>

            <div className="sg-card p-4">
              <p className="text-xs text-[var(--sg-text-muted)]">Missing / Weak Skills</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-warning)]">
                {metrics.missingCount}
              </p>
              <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                Below target requirement
              </p>
            </div>

            <div className="sg-card p-4">
              <p className="text-xs text-[var(--sg-text-muted)]">Critical Deficiencies</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[var(--sg-danger)]">
                {metrics.criticalCount}
              </p>
              <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                Priority score ≥ 12
              </p>
            </div>
          </section>

          {/* G. CONTEXTUAL AI INSIGHT PANEL */}
          <AiInsightPanel
            result={skillGapResult}
            careerTitle={activeCareer.title}
            actionLabel="Generate Personalized Prescription"
            onGeneratePrescription={() => navigate("/app/prescription")}
          />

          {/* SECTION NAVIGATION TABS */}
          <div
            role="tablist"
            aria-label="Skill gap intelligence views"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-1.5 w-fit"
          >
            {(
              [
                ["overview", "Comparison & Calibration"],
                ["matrix", "Interactive Gap Matrix"],
                ["visualizations", "Charts & Heatmap"],
                ["recommendations", "Priority Breakdown"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? "bg-[#101D3A] text-white dark:bg-[#3478F6]"
                    : "text-[var(--sg-text-muted)] hover:text-[var(--sg-text)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* C. SKILL PROFICIENCY COMPARISON & LIVE CALIBRATION */}
          {activeTab === "overview" ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                      Skill Proficiency Comparison
                    </h2>
                    <p className="text-xs text-[var(--sg-text-muted)]">
                      Calibrate your 0–4 proficiency level per skill to recalculate gap % and priority score instantly.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {skillGapResult.items.map((item) => (
                    <SkillProficiencyCard
                      key={item.skillId}
                      item={item}
                      onChangeLevel={(skillId, nextLevel) =>
                        void handleSkillLevelChange(skillId, nextLevel)
                      }
                    />
                  ))}
                </div>
              </section>

              <aside className="space-y-6 lg:col-span-5">
                <section className="sg-card p-5">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Current vs Required Radar
                  </h2>
                  <div className="mt-4">
                    <SkillRadarChart items={skillGapResult.items} />
                  </div>
                </section>

                <section className="sg-card p-5">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Priority Distribution
                  </h2>
                  <div className="mt-4">
                    <PriorityDistributionChart items={skillGapResult.items} />
                  </div>
                </section>
              </aside>
            </div>
          ) : null}

          {/* D. SKILL GAP MATRIX (SORTABLE & FILTERABLE TABLE) */}
          {activeTab === "matrix" ? (
            <section className="sg-card p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[var(--sg-border)] pb-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                    Skill Gap Matrix
                  </h2>
                  <p className="text-xs text-[var(--sg-text-muted)]">
                    Sort by priority, gap %, or importance and filter by severity tier.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--sg-text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={matrixSearch}
                      onChange={(e) => setMatrixSearch(e.target.value)}
                      placeholder="Filter skills..."
                      aria-label="Filter skill matrix"
                      className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--sg-text)]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--sg-surface-muted)] p-1">
                    {(["all", "Critical", "High", "Medium", "Achieved"] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setMatrixFilter(tier)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          matrixFilter === tier
                            ? "bg-[var(--sg-surface)] text-[var(--sg-text)] shadow-xs"
                            : "text-[var(--sg-text-muted)] hover:text-[var(--sg-text)]"
                        }`}
                      >
                        {tier === "all" ? "All" : tier}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredMatrixItems.length === 0 ? (
                <div className="mt-4">
                  <EmptyStateCard
                    title="No skills match this filter"
                    description="Clear your search text or select All priorities."
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setMatrixFilter("all");
                          setMatrixSearch("");
                        }}
                        className="rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Reset Matrix Filters
                      </button>
                    }
                  />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                    <thead className="border-b border-[var(--sg-border)] text-[11px] font-semibold text-[var(--sg-text-muted)]">
                      <tr>
                        <th className="py-2.5 pr-4">
                          <button
                            type="button"
                            onClick={() => toggleSort("name")}
                            className="inline-flex items-center gap-1 hover:text-[var(--sg-text)]"
                          >
                            Skill <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </th>
                        <th className="py-2.5 px-3 text-right">Current Level</th>
                        <th className="py-2.5 px-3 text-right">Required Level</th>
                        <th className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleSort("gap")}
                            className="inline-flex items-center gap-1 hover:text-[var(--sg-text)]"
                          >
                            Gap <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </th>
                        <th className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleSort("importance")}
                            className="inline-flex items-center gap-1 hover:text-[var(--sg-text)]"
                          >
                            Importance <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </th>
                        <th className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => toggleSort("priority")}
                            className="inline-flex items-center gap-1 hover:text-[var(--sg-text)]"
                          >
                            Priority <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </th>
                        <th className="py-2.5 pl-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--sg-border)]">
                      {filteredMatrixItems.map((item) => {
                        const gapPct =
                          item.targetLevel > 0
                            ? Math.round((item.gap / item.targetLevel) * 100)
                            : 0;
                        const tier = getPriorityTierFromItem(item.gap, item.priorityScore);
                        return (
                          <tr key={item.skillId} className="hover:bg-[var(--sg-bg)]/70">
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-[var(--sg-text)]">{item.skillName}</p>
                              <p className="text-[11px] text-[var(--sg-text-muted)]">
                                {item.requirementType === "required" ? "Required" : "Supporting"}
                              </p>
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--sg-text)]">
                              {item.currentLevel} / 4
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--sg-violet)]">
                              {item.targetLevel} / 4
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums">
                              <span
                                className={
                                  gapPct > 0 ? "text-[var(--sg-danger)]" : "text-[var(--sg-teal)]"
                                }
                              >
                                {gapPct}% ({item.gap === 0 ? "0" : `-${item.gap}`})
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--sg-text-secondary)]">
                              {item.importance} / 5
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <PriorityBadge tier={tier} />
                                <span className="font-mono text-[11px] tabular-nums text-[var(--sg-text-muted)]">
                                  ({item.priorityScore})
                                </span>
                              </div>
                            </td>
                            <td className="py-3 pl-4 text-right">
                              <Link
                                to="/app/prescription"
                                className="inline-flex items-center gap-1 rounded-md border border-[var(--sg-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--sg-primary)] hover:border-[var(--sg-primary)] whitespace-nowrap"
                              >
                                {item.gap > 0 ? "Prescribe Plan" : "View Mastery"}
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : null}

          {/* E. SKILL GAP VISUALIZATION SUITE */}
          {activeTab === "visualizations" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="sg-card p-6 lg:col-span-6">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Proficiency Radar (Current vs Required)
                  </h2>
                  <div className="mt-4">
                    <SkillRadarChart items={skillGapResult.items} />
                  </div>
                </section>

                <section className="sg-card p-6 lg:col-span-6">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Horizontal Gap Comparison Bars
                  </h2>
                  <div className="mt-4">
                    <SkillGapBarChart items={skillGapResult.items} />
                  </div>
                </section>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="sg-card p-6 lg:col-span-8">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Skill Deficiency Heatmap (Levels 0–4)
                  </h2>
                  <div className="mt-4">
                    <SkillGapHeatmap items={skillGapResult.items} />
                  </div>
                </section>

                <section className="sg-card p-6 lg:col-span-4">
                  <h2 className="border-b border-[var(--sg-border)] pb-3 font-display text-base font-bold text-[var(--sg-text)]">
                    Priority Distribution
                  </h2>
                  <div className="mt-4">
                    <PriorityDistributionChart items={skillGapResult.items} />
                  </div>
                </section>
              </div>

              <section className="sg-card p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                      Skill Dependency Graph
                    </h2>
                    <p className="text-xs text-[var(--sg-text-muted)]">
                      Interactive view linking your baseline to target role nodes.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--sg-text-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--sg-teal)]" aria-hidden="true" />
                    <span>{t(locale, "fairnessBadge")}</span>
                  </div>
                </div>
                <SkillGraphNetwork
                  studentName={currentUser?.fullName || "Student"}
                  careerTitle={activeCareer.title}
                  items={skillGapResult.items}
                />
              </section>
            </div>
          ) : null}

          {/* F. PRIORITY-BASED SKILL RECOMMENDATIONS */}
          {activeTab === "recommendations" ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {(
                [
                  {
                    title: "Critical Gaps",
                    tier: "Critical" as PriorityTier,
                    items: priorityGroups.Critical,
                    emptyText: "No critical skill deficiencies detected for this role.",
                  },
                  {
                    title: "High Priority",
                    tier: "High" as PriorityTier,
                    items: priorityGroups.High,
                    emptyText: "No high-priority gaps detected.",
                  },
                  {
                    title: "Medium & Supporting Priority",
                    tier: "Medium" as PriorityTier,
                    items: priorityGroups.Medium,
                    emptyText: "No medium-priority gaps remaining.",
                  },
                  {
                    title: "Skills Already Achieved",
                    tier: "Achieved" as PriorityTier,
                    items: priorityGroups.Achieved,
                    emptyText: "No target competencies have reached benchmark yet.",
                  },
                ] as const
              ).map((group) => (
                <section key={group.title} className="sg-card p-6">
                  <div className="flex items-center justify-between border-b border-[var(--sg-border)] pb-3">
                    <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                      {group.title} ({group.items.length})
                    </h2>
                    <PriorityBadge tier={group.tier} />
                  </div>

                  {group.items.length === 0 ? (
                    <p className="mt-4 text-xs text-[var(--sg-text-muted)]">{group.emptyText}</p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {group.items.map((item) => (
                        <div
                          key={item.skillId}
                          className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[var(--sg-text)]">
                              {item.skillName}
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[var(--sg-text-muted)]">
                              {item.currentLevel}/4 → {item.targetLevel}/4
                            </span>
                          </div>
                          <div className="mt-2">
                            <SkillComparisonBar
                              currentLevel={item.currentLevel}
                              targetLevel={item.targetLevel}
                              showLabels={false}
                              heightClass="h-2"
                            />
                          </div>
                          <p className="mt-2.5 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                            <strong className="text-[var(--sg-text)]">Why it matters:</strong>{" "}
                            {item.rationale}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                            {item.reasoning}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          ) : null}

          {/* ALWAYS-ACCESSIBLE GEMINI CAREER COACH + EXPLAINABILITY AUDIT */}
          <section className="sg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--sg-violet)]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                  Ask SkillGraph AI Career Coach
                </h2>
              </div>
              <DataSourceTag source="real" detail="Server-side Gemini proxy (/api/v1/career-assistant)" />
            </div>
            <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
              {skillGapResult.fairnessGuarantee}
            </p>

            <form onSubmit={handleAskAssistant} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                aria-label="Ask the grounded career assistant"
                className="flex-1 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-4 py-2.5 text-sm text-[var(--sg-text)]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3478F6] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{aiLoading ? "Analyzing..." : "Ask AI Coach"}</span>
              </button>
            </form>

            {aiError ? (
              <div className="mt-4">
                <ErrorStateCard title="AI Career Coach unavailable" message={aiError} />
              </div>
            ) : null}

            {aiResponse ? (
              <div className="mt-4 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-2 text-xs text-[var(--sg-text-muted)]">
                  <span className="font-semibold text-[var(--sg-warning)]">{aiResponse.disclaimer}</span>
                  <span className="font-mono">{aiResponse.promptVersion}</span>
                </div>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--sg-text-secondary)]">
                  {aiResponse.answer}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </WorkspaceLayout>
  );
}

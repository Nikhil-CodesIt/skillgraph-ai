import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  ExternalLink,
  FolderGit2,
  Layers,
  Plus,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { useAppStore } from "../app/store";
import { SkillGraphNetwork } from "../components/charts/SkillGraphNetwork";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { PriorityBadge } from "../components/skill-intel/PriorityBadge";
import { SkillComparisonBar } from "../components/skill-intel/SkillComparisonBar";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { SUPPORTED_DOMAIN_CATALOG } from "../data/prescriptionCatalog";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import type { DeepAiPrescription, PracticeProblem } from "../schemas/prescription";
import { prescriptionService } from "../services";
import { computeCareerImpactSimulation, getShortSkillLabel } from "../utils/prescriptionEngine";
import { buildSkillCurriculumDetail } from "../utils/skillPrescriptionDetails";

const PLATFORMS: Array<"All" | PracticeProblem["platform"]> = [
  "All",
  "LeetCode",
  "CodeChef",
  "HackerRank",
  "Codeforces",
  "Project Euler",
];

export default function PrescriptionEnginePage() {
  const pushToast = useAppStore((s) => s.pushToast);
  const solvedProblemIds = useAppStore((s) => s.solvedProblemIds);
  const completedProjectIds = useAppStore((s) => s.completedProjectIds);
  const uploadedCertificates = useAppStore((s) => s.uploadedCertificates);
  const toggleSolvedProblem = useAppStore((s) => s.toggleSolvedProblem);
  const toggleCompletedProject = useAppStore((s) => s.toggleCompletedProject);
  const addUploadedCertificate = useAppStore((s) => s.addUploadedCertificate);
  const removeUploadedCertificate = useAppStore((s) => s.removeUploadedCertificate);

  const {
    currentUser,
    careers,
    skills,
    baseProfile,
    profile,
    boostCount,
    activeCareer,
    skillGapResult,
    prescriptions,
    learningStages,
    learningDoctor,
    practiceProblems,
    projectRecommendations,
    isLoading,
    isError,
    errorMessage,
    refetchAll,
  } = useWorkspaceAnalysis();

  const updateProfile = useUpdateProfileMutation();

  const [selectedDomain, setSelectedDomain] = useState<string>(
    SUPPORTED_DOMAIN_CATALOG[0]?.domain ?? "Programming Languages"
  );
  const [customTopic, setCustomTopic] = useState<string>("System Design");
  const [aiPrescription, setAiPrescription] = useState<DeepAiPrescription | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [expandedSkillIds, setExpandedSkillIds] = useState<Record<string, boolean>>({});
  const [checkedCheckpoints, setCheckedCheckpoints] = useState<Record<string, boolean>>({});
  const [selectedWhatIfSkills, setSelectedWhatIfSkills] = useState<string[]>([]);
  const [platformFilter, setPlatformFilter] = useState<"All" | PracticeProblem["platform"]>("All");

  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certSkillId, setCertSkillId] = useState("sql");

  const handleCareerChange = async (careerId: string) => {
    if (!baseProfile) return;
    setSelectedWhatIfSkills([]);
    await updateProfile.mutateAsync({ ...baseProfile, targetCareerId: careerId });
    const next = careers.find((c) => c.id === careerId);
    if (next) {
      pushToast({ title: `Prescription updated for ${next.title}`, variant: "info" });
    }
  };

  const handleUpdateProficiencyAfterAssessment = async (
    skillId: string,
    skillName: string,
    currentLevel: number,
    targetLevel: number
  ) => {
    if (!baseProfile) return;
    const nextLevel = Math.min(4, Math.max(currentLevel + 1, Math.min(targetLevel, currentLevel + 1)));
    const now = new Date().toISOString();
    const existing = baseProfile.skills.find((s) => s.skillId === skillId);
    const updatedSkills = existing
      ? baseProfile.skills.map((s) =>
          s.skillId === skillId ? { ...s, currentLevel: nextLevel, updatedAt: now } : s
        )
      : [...baseProfile.skills, { skillId, currentLevel: nextLevel, updatedAt: now }];

    await updateProfile.mutateAsync({ ...baseProfile, skills: updatedSkills });
    pushToast({
      title: `Proficiency updated for ${getShortSkillLabel(skillName)}`,
      description: `Raised verified level to ${nextLevel}/4 after checkpoint verification.`,
      variant: "success",
    });
  };

  const handleGenerateDeepPrescription = async (topicInput?: string, domainInput?: string) => {
    if (!profile || !activeCareer) return;
    const topic = (topicInput ?? customTopic).trim();
    const domain = domainInput ?? selectedDomain;
    if (topic.length < 2) return;

    const matchedDomain = SUPPORTED_DOMAIN_CATALOG.find((d) => d.domain === domain);
    const linkedLevel =
      profile.skills.find((s) => s.skillId === matchedDomain?.linkedSkillId)?.currentLevel ?? 1;

    setAiLoading(true);
    setAiError(null);
    const res = await prescriptionService.generateDeepPrescription({
      topic,
      domain,
      currentLevel: linkedLevel,
      targetCareerTitle: activeCareer.title,
      weeklyHoursAvailable: profile.weeklyHoursAvailable || 10,
      consentRecorded: true,
    });
    setAiLoading(false);

    if (!res.ok) {
      setAiError(res.error.message);
      pushToast({
        title: "AI Prescription Generation Failed",
        description: res.error.message,
        variant: "error",
      });
      return;
    }
    setAiPrescription(res.value);
  };

  const toggleWhatIfSkill = (skillId: string) => {
    setSelectedWhatIfSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleCertificateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim()) return;
    addUploadedCertificate({
      title: certTitle.trim(),
      issuer: certIssuer.trim() || "Verified Coursework",
      skillId: certSkillId,
    });
    setCertTitle("");
    setCertIssuer("");
    pushToast({
      title: "Certificate recorded — readiness regenerated",
      description: "Your skill score, roadmap, and prescriptions have been updated.",
      variant: "success",
    });
  };

  const scenarios =
    profile && activeCareer
      ? computeCareerImpactSimulation(profile, activeCareer, prescriptions, selectedWhatIfSkills)
      : [];

  const filteredProblems =
    platformFilter === "All"
      ? practiceProblems
      : practiceProblems.filter((p) => p.platform === platformFilter);

  const activeDomainObj =
    SUPPORTED_DOMAIN_CATALOG.find((d) => d.domain === selectedDomain) ??
    SUPPORTED_DOMAIN_CATALOG[0];

  return (
    <WorkspaceLayout
      title="AI Skill Prescription Engine"
      subtitle="Transform detected skill deficiencies into structured learning objectives, beginner-to-advanced stages, coding exercises, projects, and assessment checkpoints."
      breadcrumb="Workspace > Career Intelligence > AI Skill Prescription"
      primaryAction={
        careers.length > 0 && activeCareer ? (
          <div className="flex flex-wrap items-center gap-2">
            {boostCount > 0 ? (
              <span className="rounded-lg border border-[#19B99A]/40 bg-[#19B99A]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#19B99A]">
                +{boostCount} Proficiency Boost{boostCount > 1 ? "s" : ""}
              </span>
            ) : null}
            <select
              aria-label="Target career role for prescription"
              value={activeCareer.id}
              onChange={(e) => void handleCareerChange(e.target.value)}
              className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--sg-text)]"
            >
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        ) : null
      }
    >
      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
      ) : !profile || !activeCareer || !skillGapResult || !learningDoctor ? null : (
        <div className="space-y-6">
          {/* 1. AI Learning Doctor Diagnosis Hero Card */}
          <section
            aria-label="AI Learning Doctor diagnosis"
            className="rounded-xl border border-[#203258] bg-[#101D3A] p-6 text-white"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#19B99A]">
                    <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                    Skill Deficiency Diagnosis
                  </span>
                  <DataSourceTag source="real" detail="Deterministic diagnosis + Gemini enrichment" />
                </div>

                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Readiness Projection:{" "}
                  <span className="font-mono tabular-nums text-[#E9A23B]">
                    {learningDoctor.currentReadiness}%
                  </span>{" "}
                  →{" "}
                  <span className="font-mono tabular-nums text-[#19B99A]">
                    {learningDoctor.projectedReadiness}%
                  </span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">{learningDoctor.summary}</p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-white/15 bg-[#162547] p-3">
                    <p className="text-[11px] text-slate-300">Total Learning Duration</p>
                    <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                      {learningDoctor.estimatedTotalHours} hrs
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/15 bg-[#162547] p-3">
                    <p className="text-[11px] text-slate-300">Estimated Timeline</p>
                    <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                      {learningDoctor.estimatedWeeksToJobReady} wks
                    </p>
                  </div>
                  <div className="col-span-2 rounded-lg border border-white/15 bg-[#162547] p-3 sm:col-span-1">
                    <p className="text-[11px] text-slate-300">Completed Proof</p>
                    <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#19B99A]">
                      {solvedProblemIds.length} Ex · {completedProjectIds.length} Proj
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border border-white/15 bg-[#162547] p-4 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold text-[#E9A23B]">Root Causes Identified</p>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-slate-200">
                    {learningDoctor.rootCauses.map((cause) => (
                      <li key={cause} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E05252]" />
                        <span>{cause}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-t border-white/10 pt-3">
                  <p className="text-xs font-semibold text-[#19B99A]">Prescribed Actions</p>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-slate-200">
                    {learningDoctor.recommendedActions.map((act) => (
                      <li key={act} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#19B99A]" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Per-Weak-Skill Structured Prescriptions */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                  Personalized Weak Skill Prescriptions ({prescriptions.length})
                </h2>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Every deficiency includes skill overview, learning objectives, stages, topics, exercises, projects, resources, and assessment checkpoints.
                </p>
              </div>
              <DataSourceTag source="real" detail="Derived from weighted skill-gap analysis & taxonomy" />
            </div>

            {prescriptions.length === 0 ? (
              <div className="sg-card p-6 text-sm text-[var(--sg-teal)]">
                All target role skills are currently met! Explore Advanced Projects or switch target career roles above.
              </div>
            ) : (
              <div className="space-y-5">
                {prescriptions.map((item) => {
                  const gapItem = skillGapResult.items.find((g) => g.skillId === item.skillId);
                  const detail = buildSkillCurriculumDetail(item, gapItem, activeCareer.title);
                  const isExpanded = expandedSkillIds[item.skillId] ?? true;

                  const matchedProblems = practiceProblems
                    .filter((p) => p.skillTag === item.skillId)
                    .slice(0, 2);
                  const matchedProjects = projectRecommendations
                    .filter((proj) =>
                      proj.requiredSkills.some((r) =>
                        getShortSkillLabel(item.skillName)
                          .toLowerCase()
                          .includes(r.toLowerCase()) ||
                        r.toLowerCase().includes(getShortSkillLabel(item.skillName).toLowerCase())
                      )
                    )
                    .slice(0, 2);

                  const completedCheckpointsCount = detail.checkpoints.filter(
                    (_, idx) => checkedCheckpoints[`${item.skillId}-${idx}`]
                  ).length;

                  return (
                    <article key={item.skillId} className="sg-card p-5 sm:p-6">
                      {/* Header & Metrics */}
                      <div className="flex flex-col justify-between gap-4 border-b border-[var(--sg-border)] pb-4 lg:flex-row lg:items-start">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sg-text-muted)]">
                            <span className="font-semibold text-[var(--sg-violet)]">{item.domain}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Demand {item.industryDemandScore}/100
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Est. {item.estimatedLearningHours} hrs
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-display text-lg font-bold text-[var(--sg-text)]">
                              {item.skillName}
                            </h3>
                            <PriorityBadge tier={item.learningPriority} />
                          </div>
                          <p className="max-w-3xl text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                            {detail.overview} <strong className="text-[var(--sg-text)]">Why it matters:</strong>{" "}
                            {detail.whyItMatters}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-right">
                            <p className="text-[10px] text-[var(--sg-text-muted)]">Readiness Impact</p>
                            <p className="font-mono text-xs font-bold tabular-nums text-[var(--sg-teal)]">
                              {item.expectedImprovement}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSkillIds((prev) => ({
                                ...prev,
                                [item.skillId]: !isExpanded,
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--sg-border)] px-3 py-2 text-xs font-semibold text-[var(--sg-text)] hover:border-[var(--sg-primary)]"
                          >
                            <span>{isExpanded ? "Collapse Plan" : "Expand Plan"}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Proficiency Comparison Bar */}
                      <div className="mt-4">
                        <SkillComparisonBar
                          currentLevel={item.currentLevel}
                          targetLevel={item.targetLevel}
                        />
                      </div>

                      {isExpanded ? (
                        <div className="mt-5 space-y-5">
                          {/* Prerequisites Check */}
                          <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                            <p className="text-xs font-semibold text-[var(--sg-text)]">
                              Prerequisite Verification
                            </p>
                            {item.missingPrerequisitesWarning ? (
                              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--sg-warning)]">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                {item.missingPrerequisitesWarning}
                              </p>
                            ) : null}
                            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                              {item.prerequisites.map((pre) => (
                                <li
                                  key={pre.concept}
                                  className={`flex items-center gap-1.5 text-xs ${
                                    pre.met ? "text-[var(--sg-teal)]" : "text-[var(--sg-text-secondary)]"
                                  }`}
                                >
                                  <span>{pre.met ? "✓" : "○"}</span>
                                  <span>{pre.concept}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Learning Objectives & Recommended Topics */}
                          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                              <p className="text-xs font-semibold text-[var(--sg-primary)]">
                                Learning Objectives
                              </p>
                              <ul className="mt-2 space-y-1.5 text-xs text-[var(--sg-text-secondary)]">
                                {detail.objectives.map((obj) => (
                                  <li key={obj} className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sg-primary)]" />
                                    <span>{obj}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                              <p className="text-xs font-semibold text-[var(--sg-violet)]">
                                Recommended Topics
                              </p>
                              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs text-[var(--sg-text-secondary)]">
                                {detail.recommendedTopics.map((topic) => (
                                  <li
                                    key={topic}
                                    className="rounded border border-[var(--sg-border)] bg-[var(--sg-surface)] px-2.5 py-1.5 font-medium text-[var(--sg-text)]"
                                  >
                                    {topic}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Beginner-to-Advanced Learning Stages */}
                          <div>
                            <p className="mb-2 text-xs font-semibold text-[var(--sg-text)]">
                              Beginner-to-Advanced Progression
                            </p>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                              {detail.stages.map((st) => (
                                <div
                                  key={st.level}
                                  className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3.5"
                                >
                                  <p className="font-mono text-[11px] font-bold text-[var(--sg-primary)]">
                                    {st.level}
                                  </p>
                                  <p className="mt-0.5 text-xs font-bold text-[var(--sg-text)]">
                                    {st.title}
                                  </p>
                                  <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                                    {st.focus}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Coding Exercises, Practical Projects & Assessment Checkpoints */}
                          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            {/* Coding Exercises */}
                            <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                              <p className="text-xs font-semibold text-[var(--sg-text)]">
                                Coding Exercises
                              </p>
                              {matchedProblems.length > 0 ? (
                                <ul className="mt-2 space-y-2 text-xs">
                                  {matchedProblems.map((prob) => (
                                    <li
                                      key={prob.id}
                                      className="rounded border border-[var(--sg-border)] bg-[var(--sg-surface)] p-2.5"
                                    >
                                      <p className="font-mono text-[10px] text-[var(--sg-primary)]">
                                        {prob.platform} · {prob.difficulty}
                                      </p>
                                      <a
                                        href={prob.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[var(--sg-text)] hover:text-[var(--sg-primary)]"
                                      >
                                        {prob.title} <ExternalLink className="h-3 w-3" />
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 text-xs text-[var(--sg-text-secondary)]">
                                  Apply {getShortSkillLabel(item.skillName)} inside the multi-platform Practice Engine below.
                                </p>
                              )}
                            </div>

                            {/* Practical Projects */}
                            <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                              <p className="text-xs font-semibold text-[var(--sg-text)]">
                                Practical Projects
                              </p>
                              {matchedProjects.length > 0 ? (
                                <ul className="mt-2 space-y-2 text-xs">
                                  {matchedProjects.map((proj) => (
                                    <li
                                      key={proj.id}
                                      className="rounded border border-[var(--sg-border)] bg-[var(--sg-surface)] p-2.5"
                                    >
                                      <p className="font-mono text-[10px] text-[var(--sg-violet)]">
                                        {proj.difficulty} · ~{proj.estimatedHours}h
                                      </p>
                                      <p className="mt-0.5 font-semibold text-[var(--sg-text)]">
                                        {proj.title}
                                      </p>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 text-xs text-[var(--sg-text-secondary)]">
                                  Build a production capstone integrating {getShortSkillLabel(item.skillName)} with automated tests.
                                </p>
                              )}
                            </div>

                            {/* Assessment Checkpoints + Proficiency Update */}
                            <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-[var(--sg-text)]">
                                  Assessment Checkpoints
                                </span>
                                <span className="font-mono text-[11px] tabular-nums text-[var(--sg-teal)]">
                                  {completedCheckpointsCount}/{detail.checkpoints.length}
                                </span>
                              </div>
                              <ul className="mt-2 space-y-2 text-xs">
                                {detail.checkpoints.map((cp, idx) => {
                                  const key = `${item.skillId}-${idx}`;
                                  const checked = Boolean(checkedCheckpoints[key]);
                                  return (
                                    <li key={cp}>
                                      <label className="flex cursor-pointer items-start gap-2 text-[var(--sg-text-secondary)]">
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={(e) =>
                                            setCheckedCheckpoints((prev) => ({
                                              ...prev,
                                              [key]: e.target.checked,
                                            }))
                                          }
                                          className="mt-0.5 h-3.5 w-3.5 rounded border-[var(--sg-border)]"
                                        />
                                        <span className={checked ? "line-through text-[var(--sg-text-muted)]" : ""}>
                                          {cp}
                                        </span>
                                      </label>
                                    </li>
                                  );
                                })}
                              </ul>
                              <button
                                type="button"
                                disabled={item.currentLevel >= 4 || updateProfile.isPending}
                                onClick={() =>
                                  void handleUpdateProficiencyAfterAssessment(
                                    item.skillId,
                                    item.skillName,
                                    item.currentLevel,
                                    item.targetLevel
                                  )
                                }
                                className="mt-3 w-full rounded-lg bg-[#19B99A] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                              >
                                Complete Checkpoint (+1 Level)
                              </button>
                            </div>
                          </div>

                          {/* Learning Resources */}
                          <div className="border-t border-[var(--sg-border)] pt-3">
                            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--sg-text-muted)]">
                              <BookOpen className="h-3.5 w-3.5 text-[var(--sg-primary)]" />
                              Curated Learning Resources
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {item.resources.map((res) => (
                                <a
                                  key={res.url}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-2.5 py-1.5 text-xs hover:border-[var(--sg-primary)]"
                                >
                                  <span className="font-mono text-[10px] font-semibold text-[var(--sg-primary)]">
                                    {res.type}
                                  </span>
                                  <span className="font-medium text-[var(--sg-text)]">{res.title}</span>
                                  <ExternalLink className="h-3 w-3 text-[var(--sg-text-muted)]" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Universal 9-Domain Explorer + Live Gemini Deep Prescription Generator */}
          <section className="sg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                  9-Domain AI Skill Prescription Generator
                </h2>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Select any skill or framework across 9 technical domains to generate a tailored Gemini prescription.
                </p>
              </div>
              <DataSourceTag source="real" detail="Live Gemini endpoint (/api/v1/prescription/generate)" />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {SUPPORTED_DOMAIN_CATALOG.map((d) => (
                <button
                  key={d.domain}
                  type="button"
                  onClick={() => setSelectedDomain(d.domain)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedDomain === d.domain
                      ? "bg-[#101D3A] text-white dark:bg-[#3478F6]"
                      : "border border-[var(--sg-border)] bg-[var(--sg-bg)] text-[var(--sg-text-secondary)] hover:border-[var(--sg-primary)]"
                  }`}
                >
                  {d.domain}
                </button>
              ))}
            </div>

            {activeDomainObj ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {activeDomainObj.items.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => {
                      setCustomTopic(tech);
                      void handleGenerateDeepPrescription(tech, activeDomainObj.domain);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      customTopic === tech
                        ? "border-[#8657E8] bg-[#8657E8]/10 text-[#8657E8]"
                        : "border-[var(--sg-border)] bg-[var(--sg-bg)] text-[var(--sg-text)] hover:border-[#3478F6]"
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleGenerateDeepPrescription();
              }}
              className="mt-4 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                aria-label="Enter any skill, framework, or domain topic"
                placeholder="Type any skill, framework, or tool (e.g., Kubernetes, GraphQL, Rust)..."
                className="flex-1 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-4 py-2.5 text-sm text-[var(--sg-text)]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8657E8] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {aiLoading ? "Generating..." : "Generate AI Prescription"}
              </button>
            </form>

            {aiError ? (
              <div className="mt-4">
                <ErrorStateCard title="AI Prescription Generation Error" message={aiError} />
              </div>
            ) : null}

            {aiPrescription ? (
              <div className="mt-5 rounded-xl border border-[#8657E8]/35 bg-[var(--sg-bg)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--sg-text)]">
                      {aiPrescription.topic} · {aiPrescription.domain}
                    </h3>
                    <p className="text-xs font-semibold text-[var(--sg-warning)]">
                      {aiPrescription.disclaimer}
                    </p>
                  </div>
                  <DataSourceTag source={aiPrescription.source} detail={aiPrescription.promptVersion} />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--sg-text-secondary)]">
                  {aiPrescription.whyLearnThis}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4">
                    <p className="text-xs font-semibold text-[var(--sg-primary)]">
                      Prerequisites &amp; Practice Focus
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[var(--sg-text-secondary)]">
                      {aiPrescription.prerequisites.map((pre) => (
                        <li key={pre}>• Prereq: {pre}</li>
                      ))}
                      {aiPrescription.practiceFocus.map((pf) => (
                        <li key={pf} className="text-[var(--sg-violet)]">
                          • Practice: {pf}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 border-t border-[var(--sg-border)] pt-2 text-xs text-[var(--sg-text)]">
                      <strong>Capstone:</strong> {aiPrescription.capstoneProject}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {aiPrescription.stages.map((st) => (
                      <div
                        key={st.stage}
                        className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-3"
                      >
                        <p className="text-xs font-bold text-[var(--sg-text)]">{st.stage}</p>
                        <p className="text-xs text-[var(--sg-text-secondary)]">{st.objective}</p>
                        <p className="mt-1 font-mono text-[11px] text-[var(--sg-teal)]">
                          Deliverable: {st.deliverable}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          {/* 4. Sequential AI Learning Path Generator + Career Impact Simulator */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="sg-card p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                    Sequential Learning Stages ({learningStages.length})
                  </h2>
                </div>
                <DataSourceTag source="real" detail="Adapted to your proficiency" />
              </div>

              <ol className="mt-4 space-y-2.5">
                {learningStages.map((stage) => {
                  const statusBadge =
                    stage.status === "Completed"
                      ? "bg-[#19B99A]/15 text-[#0F8A72] dark:text-[#6EE7D3]"
                      : stage.status === "Current Focus"
                        ? "bg-[#3478F6] text-white"
                        : "bg-[var(--sg-surface-muted)] text-[var(--sg-text-muted)]";
                  return (
                    <li
                      key={stage.stageNumber}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--sg-text)]">{stage.title}</p>
                        <p className="truncate text-[11px] text-[var(--sg-text-muted)]">
                          Focus: {stage.focusSkills.join(", ")} · ~{stage.estimatedHours}h
                        </p>
                      </div>
                      <span className={`shrink-0 rounded px-2.5 py-1 text-[11px] font-semibold ${statusBadge}`}>
                        {stage.status}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="sg-card p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[var(--sg-violet)]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                    Career Impact Simulator
                  </h2>
                </div>
                <DataSourceTag source="real" detail="Live weighted score simulator" />
              </div>

              {prescriptions.length > 0 ? (
                <div className="mt-4">
                  <p className="text-xs font-medium text-[var(--sg-text-muted)]">
                    Toggle skills to simulate combined readiness lift:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {prescriptions.map((p) => {
                      const active = selectedWhatIfSkills.includes(p.skillId);
                      return (
                        <button
                          key={p.skillId}
                          type="button"
                          onClick={() => toggleWhatIfSkill(p.skillId)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            active
                              ? "border-[#8657E8] bg-[#8657E8] text-white"
                              : "border-[var(--sg-border)] bg-[var(--sg-bg)] text-[var(--sg-text)] hover:border-[#8657E8]"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {getShortSkillLabel(p.skillName)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 space-y-3">
                {scenarios.map((sc) => (
                  <div key={sc.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--sg-text)]">{sc.label}</span>
                      <span className="font-mono font-bold tabular-nums text-[var(--sg-primary)]">
                        {sc.projectedMatch}%
                        {sc.delta > 0 ? (
                          <span className="ml-1 text-[var(--sg-teal)]">(+{sc.delta}%)</span>
                        ) : null}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${sc.projectedMatch}%`,
                          backgroundColor:
                            sc.skillId === "all" ? "var(--sg-teal)" : "var(--sg-primary)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 5. Practice Recommendation Engine (5 Coding Platforms) */}
          <section className="sg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sg-border)] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                    Multi-Platform Practice Exercises
                  </h2>
                </div>
                <p className="text-xs text-[var(--sg-text-muted)]">
                  Curated coding challenges mapped to weak skills. Marking exercises solved updates your readiness score.
                </p>
              </div>
              <DataSourceTag source="simulated" detail="Curated multi-platform problem bank" />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {PLATFORMS.map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    platformFilter === plat
                      ? "bg-[#101D3A] text-white dark:bg-[#3478F6]"
                      : "border border-[var(--sg-border)] bg-[var(--sg-bg)] text-[var(--sg-text-secondary)]"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredProblems.map((prob) => {
                const isSolved = solvedProblemIds.includes(prob.id);
                return (
                  <div
                    key={prob.id}
                    className={`flex flex-col justify-between gap-3 rounded-lg border p-4 transition-colors ${
                      isSolved
                        ? "border-[#19B99A]/45 bg-[#19B99A]/8"
                        : "border-[var(--sg-border)] bg-[var(--sg-bg)]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[var(--sg-primary)]">
                          {prob.platform} · {prob.problemId}
                        </span>
                        <span className="rounded border border-[var(--sg-border)] bg-[var(--sg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sg-text)]">
                          {prob.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-[var(--sg-text)]">{prob.title}</h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[var(--sg-violet)]">{prob.topic}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                        {prob.reason}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[var(--sg-border)] pt-2.5">
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sg-primary)] hover:underline"
                      >
                        Open Problem <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          toggleSolvedProblem(prob.id);
                          pushToast({
                            title: isSolved ? "Removed solved status" : "Exercise solved — score updated",
                            variant: isSolved ? "info" : "success",
                          });
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isSolved
                            ? "bg-[#19B99A] text-white"
                            : "border border-[var(--sg-border-strong)] bg-[var(--sg-surface)] text-[var(--sg-text)] hover:border-[#19B99A]"
                        }`}
                      >
                        {isSolved ? "✓ Solved (+Boost)" : "Mark Solved"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6. Project Recommendation Engine + Certificate Upload */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="sg-card p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sg-border)] pb-4">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="h-4 w-4 text-[var(--sg-violet)]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                    Recommended Practical Projects
                  </h2>
                </div>
                <DataSourceTag source="simulated" detail="Beginner → Intermediate → Advanced" />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {projectRecommendations.slice(0, 6).map((proj) => {
                  const done = completedProjectIds.includes(proj.id);
                  return (
                    <article
                      key={proj.id}
                      className={`flex flex-col justify-between rounded-lg border p-4 ${
                        done
                          ? "border-[#19B99A]/45 bg-[#19B99A]/8"
                          : "border-[var(--sg-border)] bg-[var(--sg-bg)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[#8657E8]/12 px-2 py-0.5 text-[11px] font-bold text-[var(--sg-violet)]">
                            {proj.difficulty}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--sg-text-muted)]">
                            ~{proj.estimatedHours} hrs
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[var(--sg-text)]">{proj.title}</h3>
                        <p className="mt-1 text-[11px] text-[var(--sg-text-muted)]">
                          Skills: {proj.requiredSkills.join(" · ")}
                        </p>
                        <p className="mt-2 text-xs text-[var(--sg-text-secondary)]">
                          <strong>Resume Impact:</strong> {proj.resumeImpact}
                        </p>
                        <p className="mt-1 text-xs text-[var(--sg-text-secondary)]">
                          <strong>Portfolio Impact:</strong> {proj.portfolioImpact}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          toggleCompletedProject(proj.id);
                          pushToast({
                            title: done
                              ? "Project unmarked"
                              : "Project completed — roadmap regenerated!",
                            variant: done ? "info" : "success",
                          });
                        }}
                        className={`mt-3 w-full rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          done
                            ? "bg-[#19B99A] text-white"
                            : "border border-[var(--sg-border-strong)] bg-[var(--sg-surface)] text-[var(--sg-text)] hover:border-[var(--sg-primary)]"
                        }`}
                      >
                        {done ? "✓ Completed (+Skill Boost)" : "Mark Project Completed"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Certificate / Evidence Upload */}
            <section className="sg-card p-6 lg:col-span-4">
              <div className="flex items-center gap-2 border-b border-[var(--sg-border)] pb-3">
                <Award className="h-4 w-4 text-[var(--sg-teal)]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
                  Log Certificate / Coursework
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--sg-text-muted)]">
                Recording completed coursework boosts matching proficiency and recalculates your roadmap.
              </p>

              <form onSubmit={handleCertificateSubmit} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="cert-title" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Certificate / Course Title
                  </label>
                  <input
                    id="cert-title"
                    type="text"
                    value={certTitle}
                    onChange={(e) => setCertTitle(e.target.value)}
                    placeholder="e.g., PostgreSQL Performance Tuning"
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="cert-issuer" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Issuer / Platform
                  </label>
                  <input
                    id="cert-issuer"
                    type="text"
                    value={certIssuer}
                    onChange={(e) => setCertIssuer(e.target.value)}
                    placeholder="e.g., Coursera / NPTEL / AWS"
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="cert-skill" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Linked Taxonomy Skill
                  </label>
                  <select
                    id="cert-skill"
                    value={certSkillId}
                    onChange={(e) => setCertSkillId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs text-[var(--sg-text)]"
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2564DB]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add &amp; Recalculate Score
                </button>
              </form>

              {uploadedCertificates.length > 0 ? (
                <ul className="mt-4 space-y-2 border-t border-[var(--sg-border)] pt-3">
                  {uploadedCertificates.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--sg-text)]">{c.title}</p>
                        <p className="text-[11px] text-[var(--sg-teal)]">{c.issuer}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeUploadedCertificate(c.id)}
                        className="text-[11px] font-semibold text-[var(--sg-danger)] hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </div>

          {/* 7. SkillGraph Dependency Visualization */}
          <section className="sg-card p-6">
            <div className="mb-4">
              <h2 className="font-display text-lg font-bold text-[var(--sg-text)]">
                SkillGraph Target &amp; Dependency Path
              </h2>
              <p className="text-xs text-[var(--sg-text-muted)]">
                Inspect how closing top weak skills unlocks target role readiness.
              </p>
            </div>
            <SkillGraphNetwork
              studentName={currentUser?.fullName || "Student"}
              careerTitle={activeCareer.title}
              items={skillGapResult.items}
              recommendedNextSkillIds={prescriptions.slice(0, 2).map((p) => p.skillId)}
            />
          </section>
        </div>
      )}
    </WorkspaceLayout>
  );
}

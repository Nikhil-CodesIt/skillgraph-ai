import { ArrowRight, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { SEED_CAREERS } from "../../data/taxonomy";
import { DEMO_PERSONAS } from "../../mocks/fixtures";
import { computeSkillGapAnalysis } from "../../utils/skillGap";
import { AnimatedNumber } from "../skill-intel/AnimatedNumber";
import { getPriorityTierFromItem, PriorityBadge } from "../skill-intel/PriorityBadge";
import { SkillComparisonBar } from "../skill-intel/SkillComparisonBar";

interface ProductPreviewHeroProps {
  onStartAnalysis: (careerId: string) => void;
}

const PREVIEW_ROLES = [
  { id: "backend-engineer", label: "Backend Engineer" },
  { id: "data-analyst", label: "Data Analyst" },
  { id: "fullstack-web-dev", label: "Full Stack Developer" },
];

export function ProductPreviewHero({ onStartAnalysis }: ProductPreviewHeroProps) {
  const [selectedCareerId, setSelectedCareerId] = useState("backend-engineer");

  const previewData = useMemo(() => {
    const career =
      SEED_CAREERS.find((c) => c.id === selectedCareerId) ?? SEED_CAREERS[0]!;
    const sampleProfile = DEMO_PERSONAS.nikhil?.profile ?? DEMO_PERSONAS.aarav?.profile;
    const result = computeSkillGapAnalysis(sampleProfile?.skills ?? [], career);
    const achievedCount = result.items.filter((i) => i.gap === 0).length;
    const criticalCount = result.rankedGaps.filter(
      (g) => getPriorityTierFromItem(g.gap, g.priorityScore) === "Critical"
    ).length;
    return { career, result, achievedCount, criticalCount };
  }, [selectedCareerId]);

  const topRecommendation = previewData.result.rankedGaps[0];

  return (
    <div
      className="rounded-xl border border-[#E3E8F0] bg-[#FFFFFF] p-5 shadow-[0_14px_38px_-14px_rgba(16,29,58,0.12)] sm:p-6"
      role="region"
      aria-label="Interactive SkillGraph AI product dashboard preview"
    >
      {/* Top Preview Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E8F0] pb-4">
        <div>
          <p className="text-[11px] font-semibold text-[#68758A]">
            Live Skill Diagnostics · Sample Profile
          </p>
          <p className="font-display text-sm font-bold text-[#17243B]">
            {previewData.career.title} Benchmark
          </p>
        </div>

        {/* Interactive Role Switcher */}
        <div
          className="flex items-center gap-1 rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-1"
          role="tablist"
          aria-label="Preview target role"
        >
          {PREVIEW_ROLES.map((role) => {
            const active = role.id === selectedCareerId;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCareerId(role.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#FFFFFF] text-[#17243B] shadow-xs"
                    : "text-[#68758A] hover:text-[#17243B]"
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Career Readiness Score + Compact Metrics */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E3E8F0] bg-[#101D3A] p-3.5 text-white">
          <p className="text-[11px] text-slate-300">Career Readiness Score</p>
          <p className="mt-1 text-2xl font-bold text-white">
            <AnimatedNumber value={previewData.result.matchPercentage} suffix="%" />
          </p>
          <p className="mt-0.5 text-[11px] text-[#19B99A]">
            Weighted role match
          </p>
        </div>

        <div className="rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-3.5">
          <p className="text-[11px] text-[#68758A]">Critical Skill Gaps</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#E05252]">
            {previewData.criticalCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#68758A]">
            {previewData.result.rankedGaps.length} total weak skills
          </p>
        </div>

        <div className="rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-3.5">
          <p className="text-[11px] text-[#68758A]">Requirements Met</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#19B99A]">
            {previewData.achievedCount}/{previewData.result.items.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#68758A]">
            Meeting industry bar
          </p>
        </div>
      </div>

      {/* Current vs Industry-Required Proficiency Bars */}
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#17243B]">
            Current Proficiency vs Industry Target
          </span>
          <div className="flex items-center gap-3 text-[11px] text-[#68758A]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#3478F6]" aria-hidden="true" />
              Current
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#8657E8]" aria-hidden="true" />
              Target
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#19B99A]" aria-hidden="true" />
              Met
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {previewData.result.items.slice(0, 5).map((item) => {
            const tier = getPriorityTierFromItem(item.gap, item.priorityScore);
            return (
              <div key={item.skillId} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#17243B] truncate">
                    {item.skillName}
                  </span>
                  <PriorityBadge tier={tier} />
                </div>
                <SkillComparisonBar
                  currentLevel={item.currentLevel}
                  targetLevel={item.targetLevel}
                  showLabels={false}
                  heightClass="h-2"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Skill Recommendation Callout */}
      <div className="mt-5 flex flex-col justify-between gap-3 rounded-lg border border-[#8657E8]/25 bg-[#8657E8]/[0.06] p-3.5 sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8657E8]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>AI Skill Prescription</span>
          </div>
          <p className="text-xs leading-relaxed text-[#17243B]">
            {topRecommendation
              ? `Prioritize ${topRecommendation.skillName} (${topRecommendation.currentLevel}/4 → ${topRecommendation.targetLevel}/4) first for maximum readiness gain.`
              : "All benchmark competencies are currently met for this track."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartAnalysis(selectedCareerId)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3478F6] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap shrink-0"
        >
          <span>Analyze Track</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

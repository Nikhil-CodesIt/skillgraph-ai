import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { SkillGapResult } from "../../types/domain";
import { getPriorityTierFromItem } from "./PriorityBadge";

interface AiInsightPanelProps {
  result: SkillGapResult;
  careerTitle: string;
  actionLabel?: string;
  actionTo?: string;
  onGeneratePrescription?: () => void;
}

export function AiInsightPanel({
  result,
  careerTitle,
  actionLabel = "Generate Personalized Prescription",
  actionTo = "/app/prescription",
  onGeneratePrescription,
}: AiInsightPanelProps) {
  const topGap = result.rankedGaps[0];
  const secondGap = result.rankedGaps[1];

  let insightHeadline = "Target Career Competencies Achieved";
  let insightBody = `Your verified skill profile satisfies all weighted requirements for ${careerTitle}. Focus on production projects and timed assessments to solidify interview readiness.`;

  if (topGap) {
    const tier = getPriorityTierFromItem(topGap.gap, topGap.priorityScore);
    const gapPct =
      topGap.targetLevel > 0 ? Math.round((topGap.gap / topGap.targetLevel) * 100) : 0;

    insightHeadline = `${tier} Priority: ${topGap.skillName} (${gapPct}% below target)`;
    insightBody = `Your ${topGap.skillName} proficiency (${topGap.currentLevel}/4) is below the industry requirement (${topGap.targetLevel}/4) for ${careerTitle}. ${topGap.rationale}${
      secondGap
        ? ` Addressing ${topGap.skillName} followed by ${secondGap.skillName} delivers the fastest gain in role readiness.`
        : ""
    }`;
  }

  return (
    <aside
      aria-label="AI Skill Intelligence Insight"
      className="rounded-xl border border-[#8657E8]/30 bg-[var(--sg-surface)] p-5 shadow-xs"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--sg-violet)]">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>AI Career Intelligence Insight</span>
          </div>
          <h3 className="font-display text-base font-bold text-[var(--sg-text)]">
            {insightHeadline}
          </h3>
          <p className="max-w-3xl text-xs leading-relaxed text-[var(--sg-text-secondary)]">
            {insightBody}
          </p>
        </div>

        <div className="shrink-0">
          {onGeneratePrescription ? (
            <button
              type="button"
              onClick={onGeneratePrescription}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--sg-violet)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90 whitespace-nowrap"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              to={actionTo}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--sg-violet)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90 whitespace-nowrap"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}

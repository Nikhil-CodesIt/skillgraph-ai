import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";
import { SKILL_LEVEL_LABELS } from "../../utils/skillGap";
import { getPriorityTierFromItem, PriorityBadge } from "./PriorityBadge";
import { SkillComparisonBar } from "./SkillComparisonBar";

interface SkillProficiencyCardProps {
  item: SkillGapItem;
  onChangeLevel?: (skillId: string, nextLevel: number) => void;
  disabled?: boolean;
}

export function SkillProficiencyCard({
  item,
  onChangeLevel,
  disabled = false,
}: SkillProficiencyCardProps) {
  const [expanded, setExpanded] = useState(false);
  const gapPct = item.targetLevel > 0 ? Math.round((item.gap / item.targetLevel) * 100) : 0;
  const tier = getPriorityTierFromItem(item.gap, item.priorityScore);

  return (
    <article className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-4 transition-colors hover:border-[var(--sg-border-strong)]">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-sm font-bold text-[var(--sg-text)]">
              {item.skillName}
            </h3>
            <PriorityBadge tier={tier} />
          </div>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            {item.requirementType === "required" ? "Core Requirement" : "Supporting Competency"} ·
            Importance <span className="font-mono tabular-nums">{item.importance}/5</span> · Gap{" "}
            <span
              className={`font-mono font-semibold tabular-nums ${
                gapPct > 0 ? "text-[var(--sg-danger)]" : "text-[var(--sg-teal)]"
              }`}
            >
              {gapPct}%
            </span>
          </p>
        </div>

        {onChangeLevel ? (
          <div className="w-full shrink-0 sm:w-48">
            <label htmlFor={`skill-select-${item.skillId}`} className="sr-only">
              Proficiency level for {item.skillName}
            </label>
            <select
              id={`skill-select-${item.skillId}`}
              value={item.currentLevel}
              disabled={disabled}
              onChange={(e) => onChangeLevel(item.skillId, Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--sg-text)] transition-colors focus:border-[var(--sg-primary)]"
            >
              {Object.entries(SKILL_LEVEL_LABELS).map(([lvl, label]) => (
                <option key={lvl} value={lvl}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="mt-3">
        <SkillComparisonBar currentLevel={item.currentLevel} targetLevel={item.targetLevel} />
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--sg-border)] pt-2.5">
        <span className="font-mono text-[11px] tabular-nums text-[var(--sg-text-muted)]">
          Weight contribution: {item.weightedPointsEarned}/{item.weightedPointsPossible} pts
        </span>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sg-primary)] hover:underline"
        >
          <span>{expanded ? "Hide rationale" : "Why this matters"}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded ? (
        <div className="mt-2.5 space-y-1.5 rounded-lg bg-[var(--sg-bg)] p-3 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
          <p>
            <strong className="text-[var(--sg-text)]">Role Rationale:</strong> {item.rationale}
          </p>
          <p>
            <strong className="text-[var(--sg-text)]">Gap Calculation:</strong> {item.reasoning}
          </p>
        </div>
      ) : null}
    </article>
  );
}

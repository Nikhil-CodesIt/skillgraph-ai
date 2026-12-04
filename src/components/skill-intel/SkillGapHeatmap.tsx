import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";
import { getPriorityTierFromItem, PriorityBadge } from "./PriorityBadge";

interface SkillGapHeatmapProps {
  items: SkillGapItem[];
}

const LEVELS = [0, 1, 2, 3, 4] as const;

export function SkillGapHeatmap({ items }: SkillGapHeatmapProps) {
  const [hoveredSkill, setHoveredSkill] = useState<SkillGapItem | null>(items[0] ?? null);

  return (
    <div className="space-y-3" role="region" aria-label="Skill deficiency heatmap">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-[var(--sg-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#19B99A]" aria-hidden="true" />
            Met / Exceeded
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#3478F6]" aria-hidden="true" />
            Current Level
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E05252]/30 border border-[#E05252]" aria-hidden="true" />
            Deficiency Span
          </span>
        </div>

        {hoveredSkill ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[var(--sg-text)]">{hoveredSkill.skillName}:</span>
            <span className="font-mono tabular-nums text-[var(--sg-text-muted)]">
              {hoveredSkill.currentLevel}/4 → {hoveredSkill.targetLevel}/4
            </span>
            <PriorityBadge tier={getPriorityTierFromItem(hoveredSkill.gap, hoveredSkill.priorityScore)} />
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr className="text-[11px] font-semibold text-[var(--sg-text-muted)]">
              <th className="py-1 pr-3 text-left">Competency</th>
              {LEVELS.map((lvl) => (
                <th key={lvl} className="w-12 py-1 text-center font-mono tabular-nums">
                  L{lvl}
                </th>
              ))}
              <th className="py-1 pl-3 text-right">Gap</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isMet = item.gap === 0;
              return (
                <tr
                  key={item.skillId}
                  onMouseEnter={() => setHoveredSkill(item)}
                  onFocus={() => setHoveredSkill(item)}
                  tabIndex={0}
                  className="group cursor-default rounded-md transition-colors hover:bg-[var(--sg-surface-muted)]/40"
                >
                  <td className="py-1 pr-3 font-medium text-[var(--sg-text)] truncate max-w-[180px]">
                    {item.skillName}
                  </td>
                  {LEVELS.map((lvl) => {
                    const isFilled = lvl <= item.currentLevel;
                    const isGapCell = lvl > item.currentLevel && lvl <= item.targetLevel;
                    const isTargetBoundary = lvl === item.targetLevel;

                    let cellClass = "bg-[var(--sg-surface-muted)] text-[var(--sg-text-muted)]";
                    if (isFilled) {
                      cellClass = isMet
                        ? "bg-[#19B99A] text-white font-semibold"
                        : "bg-[#3478F6] text-white font-semibold";
                    } else if (isGapCell) {
                      cellClass =
                        item.priorityScore >= 12
                          ? "bg-[#E05252]/20 border border-[#E05252]/50 text-[#C23636] dark:text-[#FCA5A5]"
                          : "bg-[#E9A23B]/20 border border-[#E9A23B]/50 text-[#B87414] dark:text-[#FCD38D]";
                    }

                    return (
                      <td key={lvl} className="p-0.5 text-center">
                        <div
                          className={`flex h-7 items-center justify-center rounded font-mono text-[11px] tabular-nums transition-transform group-hover:scale-[1.03] ${cellClass} ${
                            isTargetBoundary ? "ring-1 ring-[#8657E8]" : ""
                          }`}
                          title={`${item.skillName}: Level ${lvl} (${
                            isFilled ? "Achieved" : isGapCell ? "Missing to target" : "Optional above target"
                          })`}
                        >
                          {lvl === item.currentLevel
                            ? "You"
                            : isTargetBoundary
                              ? "Req"
                              : isGapCell
                                ? "Gap"
                                : "·"}
                        </div>
                      </td>
                    );
                  })}
                  <td className="py-1 pl-3 text-right font-mono font-semibold tabular-nums">
                    <span className={isMet ? "text-[var(--sg-teal)]" : "text-[var(--sg-danger)]"}>
                      {item.gap === 0 ? "0" : `-${item.gap}`}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

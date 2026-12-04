import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";

interface SkillGapBarChartProps {
  items: SkillGapItem[];
}

export function SkillGapBarChart({ items }: SkillGapBarChartProps) {
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  return (
    <div className="space-y-4" role="region" aria-label="Skill proficiency versus target bar chart">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--sg-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3478F6]" aria-hidden="true" />
          Current Proficiency
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8657E8]" aria-hidden="true" />
          Industry Target
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#19B99A]" aria-hidden="true" />
          Benchmark Met
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E05252]" aria-hidden="true" />
          Critical Gap
        </span>
      </div>

      {items.map((item) => {
        const currentPct = (item.currentLevel / 4) * 100;
        const targetPct = (item.targetLevel / 4) * 100;
        const meetsTarget = item.gap === 0;
        const isCritical = item.currentLevel === 0 || item.gap >= 2;
        const gapPct = Math.round((item.gap / 4) * 100);
        const isHovered = hoveredSkillId === item.skillId;

        const barColor = meetsTarget ? "#19B99A" : isCritical ? "#E05252" : "#3478F6";

        return (
          <div
            key={item.skillId}
            onMouseEnter={() => setHoveredSkillId(item.skillId)}
            onMouseLeave={() => setHoveredSkillId(null)}
            className="rounded-lg p-1.5 transition-colors hover:bg-[var(--sg-surface-muted)]/60"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-semibold text-[var(--sg-text)]">{item.skillName}</span>
              <div className="flex items-center gap-2 shrink-0">
                {isHovered ? (
                  <span className="font-mono text-[11px] text-[var(--sg-text-muted)]">
                    Gap {gapPct}% · Wt {item.importance}
                  </span>
                ) : null}
                <span className="font-mono font-semibold tabular-nums text-[var(--sg-text-secondary)]">
                  {item.currentLevel}/4
                  <span className="text-[var(--sg-text-muted)]"> / Req {item.targetLevel}</span>
                </span>
              </div>
            </div>

            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)]">
              {/* Target level band in soft violet */}
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-[#8657E8]/18 dark:bg-[#8657E8]/28"
                style={{ width: `${targetPct}%` }}
              />
              {/* Current proficiency bar */}
              <div
                className="relative h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(currentPct, item.currentLevel > 0 ? 4 : 0)}%`,
                  backgroundColor: barColor,
                }}
              />
              {/* Target marker line */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-1 rounded-full bg-[#8657E8]"
                style={{ left: `calc(${targetPct}% - 2px)` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

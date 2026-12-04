import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";

interface SkillDistributionDonutProps {
  items: SkillGapItem[];
}

export function SkillDistributionDonut({ items }: SkillDistributionDonutProps) {
  const [hoveredBucket, setHoveredBucket] = useState<"strong" | "improving" | "missing" | null>(null);

  const strong = items.filter((i) => i.currentLevel >= 3).length;
  const improving = items.filter((i) => i.currentLevel >= 1 && i.currentLevel < 3).length;
  const missing = items.filter((i) => i.currentLevel === 0).length;
  const total = Math.max(1, items.length);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const strongLen = (strong / total) * circumference;
  const improvingLen = (improving / total) * circumference;
  const missingLen = (missing / total) * circumference;

  const activeCount =
    hoveredBucket === "strong"
      ? strong
      : hoveredBucket === "improving"
        ? improving
        : hoveredBucket === "missing"
          ? missing
          : items.length;
  const activeLabel =
    hoveredBucket === "strong"
      ? "Strong"
      : hoveredBucket === "improving"
        ? "Developing"
        : hoveredBucket === "missing"
          ? "Missing"
          : "Total Skills";

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--sg-surface-muted)" strokeWidth="13" />
          {strong > 0 ? (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#19B99A"
              strokeWidth={hoveredBucket === "strong" ? "15" : "13"}
              strokeDasharray={`${strongLen} ${circumference}`}
              strokeDashoffset={0}
              onMouseEnter={() => setHoveredBucket("strong")}
              onMouseLeave={() => setHoveredBucket(null)}
              className="cursor-pointer transition-all"
            />
          ) : null}
          {improving > 0 ? (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#3478F6"
              strokeWidth={hoveredBucket === "improving" ? "15" : "13"}
              strokeDasharray={`${improvingLen} ${circumference}`}
              strokeDashoffset={-strongLen}
              onMouseEnter={() => setHoveredBucket("improving")}
              onMouseLeave={() => setHoveredBucket(null)}
              className="cursor-pointer transition-all"
            />
          ) : null}
          {missing > 0 ? (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#E05252"
              strokeWidth={hoveredBucket === "missing" ? "15" : "13"}
              strokeDasharray={`${missingLen} ${circumference}`}
              strokeDashoffset={-(strongLen + improvingLen)}
              onMouseEnter={() => setHoveredBucket("missing")}
              onMouseLeave={() => setHoveredBucket(null)}
              className="cursor-pointer transition-all"
            />
          ) : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-xl font-bold tabular-nums text-[var(--sg-text)]">
            {activeCount}
          </span>
          <span className="text-[10px] text-[var(--sg-text-muted)]">{activeLabel}</span>
        </div>
      </div>

      <ul className="space-y-2 text-xs">
        <li
          onMouseEnter={() => setHoveredBucket("strong")}
          onMouseLeave={() => setHoveredBucket(null)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-0.5 text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#19B99A]" aria-hidden="true" />
          <span className="font-mono font-semibold tabular-nums">{strong}</span> Strong (≥ 3)
        </li>
        <li
          onMouseEnter={() => setHoveredBucket("improving")}
          onMouseLeave={() => setHoveredBucket(null)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-0.5 text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#3478F6]" aria-hidden="true" />
          <span className="font-mono font-semibold tabular-nums">{improving}</span> Developing (1–2)
        </li>
        <li
          onMouseEnter={() => setHoveredBucket("missing")}
          onMouseLeave={() => setHoveredBucket(null)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-0.5 text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#E05252]" aria-hidden="true" />
          <span className="font-mono font-semibold tabular-nums">{missing}</span> Missing (0)
        </li>
      </ul>
    </div>
  );
}

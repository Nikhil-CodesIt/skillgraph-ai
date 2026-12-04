import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";
import { getPriorityTierFromItem } from "./PriorityBadge";

interface PriorityDistributionChartProps {
  items: SkillGapItem[];
}

export function PriorityDistributionChart({ items }: PriorityDistributionChartProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const counts = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
    Achieved: 0,
  };

  for (const item of items) {
    const tier = getPriorityTierFromItem(item.gap, item.priorityScore);
    counts[tier] += 1;
  }

  const total = Math.max(1, items.length);

  const buckets = [
    { key: "Critical", label: "Critical Gaps", count: counts.Critical, color: "#E05252" },
    { key: "High", label: "High Priority", count: counts.High, color: "#E9A23B" },
    { key: "Medium", label: "Medium / Low", count: counts.Medium + counts.Low, color: "#3478F6" },
    { key: "Achieved", label: "Achieved", count: counts.Achieved, color: "#19B99A" },
  ];

  const activeBucket = buckets.find((b) => b.key === activeKey);

  return (
    <div className="space-y-4" role="region" aria-label="Skill priority distribution chart">
      {/* Segmented Horizontal Distribution Bar */}
      <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)]">
        {buckets.map((bucket) => {
          const pct = (bucket.count / total) * 100;
          if (pct === 0) return null;
          return (
            <div
              key={bucket.key}
              onMouseEnter={() => setActiveKey(bucket.key)}
              onMouseLeave={() => setActiveKey(null)}
              style={{ width: `${pct}%`, backgroundColor: bucket.color }}
              className="h-full cursor-pointer transition-opacity hover:opacity-85"
              title={`${bucket.label}: ${bucket.count} skills (${Math.round(pct)}%)`}
            />
          );
        })}
      </div>

      {/* Interactive Breakdown Bars */}
      <div className="space-y-2.5">
        {buckets.map((bucket) => {
          const pct = Math.round((bucket.count / total) * 100);
          const isHovered = activeKey === bucket.key;
          return (
            <div
              key={bucket.key}
              onMouseEnter={() => setActiveKey(bucket.key)}
              onMouseLeave={() => setActiveKey(null)}
              className={`rounded-lg px-2.5 py-1.5 transition-colors ${
                isHovered ? "bg-[var(--sg-surface-muted)]" : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-[var(--sg-text)]">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: bucket.color }}
                    aria-hidden="true"
                  />
                  {bucket.label}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[var(--sg-text-secondary)]">
                  {bucket.count} ({pct}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--sg-surface-muted)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: bucket.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {activeBucket ? (
        <p className="text-[11px] font-medium text-[var(--sg-text-muted)]">
          {activeBucket.label}: <span className="font-mono tabular-nums text-[var(--sg-text)]">{activeBucket.count}</span> of{" "}
          <span className="font-mono tabular-nums">{items.length}</span> evaluated competencies.
        </p>
      ) : (
        <p className="text-[11px] text-[var(--sg-text-muted)]">
          Hover a segment or row to inspect competency breakdown.
        </p>
      )}
    </div>
  );
}

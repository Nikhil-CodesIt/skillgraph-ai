import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";

interface SkillRadarChartProps {
  items: SkillGapItem[];
}

export function SkillRadarChart({ items }: SkillRadarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const axes = items.slice(0, 6);
  const count = axes.length;

  if (count < 3) {
    return (
      <p className="text-xs text-[var(--sg-text-muted)]">
        At least 3 skills are required to render the radar visualization.
      </p>
    );
  }

  const cx = 160;
  const cy = 135;
  const maxR = 88;
  const levels = [1, 2, 3, 4];

  const getPoint = (index: number, level: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (level / 4) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygonPoints = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = getPoint(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

  const targetPolygon = toPolygonPoints(axes.map((a) => a.targetLevel));
  const currentPolygon = toPolygonPoints(axes.map((a) => a.currentLevel));
  const hoveredItem = hoveredIndex !== null ? axes[hoveredIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 text-[var(--sg-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3478F6]" aria-hidden="true" />
            Your Level
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#8657E8]" aria-hidden="true" />
            Required Level
          </span>
        </div>
        {hoveredItem ? (
          <span className="font-mono text-[11px] font-semibold text-[#3478F6] dark:text-[#7FB0FF]">
            {hoveredItem.skillName.split(" ")[0]}: {hoveredItem.currentLevel}/4 vs {hoveredItem.targetLevel}/4 (Gap{" "}
            {hoveredItem.gap})
          </span>
        ) : (
          <span className="text-[11px] text-[var(--sg-text-muted)]">Hover nodes to compare</span>
        )}
      </div>

      <svg
        viewBox="0 0 320 270"
        role="img"
        aria-label="Radar chart comparing current skill levels against required levels"
        className="mx-auto w-full max-w-[330px]"
      >
        {/* Concentric Grid Polygons */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={toPolygonPoints(axes.map(() => lvl))}
            fill="none"
            stroke="currentColor"
            className="text-[#E3E8F0] dark:text-slate-700"
            strokeWidth="1"
          />
        ))}

        {/* Axis Spokes & Labels */}
        {axes.map((item, idx) => {
          const outer = getPoint(idx, 4);
          const labelPt = getPoint(idx, 4.95);
          const shortName = item.skillName.split("&")[0]?.trim().split(" ").slice(0, 2).join(" ") ?? item.skillName;
          return (
            <g key={item.skillId}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                className="text-[#E3E8F0] dark:text-slate-700"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#17243B] dark:fill-slate-300 text-[10px] font-semibold"
              >
                {shortName}
              </text>
            </g>
          );
        })}

        {/* Required Level Polygon (Violet) */}
        <polygon
          points={targetPolygon}
          fill="#8657E8"
          fillOpacity="0.14"
          stroke="#8657E8"
          strokeWidth="2"
          strokeDasharray="4 3"
        />

        {/* Current Level Polygon (Primary Blue) */}
        <polygon
          points={currentPolygon}
          fill="#3478F6"
          fillOpacity="0.24"
          stroke="#3478F6"
          strokeWidth="2.4"
        />

        {/* Interactive Nodes */}
        {axes.map((item, idx) => {
          const currPt = getPoint(idx, item.currentLevel);
          const tgtPt = getPoint(idx, item.targetLevel);
          return (
            <g
              key={item.skillId}
              tabIndex={0}
              role="button"
              aria-label={`${item.skillName}: current ${item.currentLevel} of 4, required ${item.targetLevel} of 4`}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className="cursor-pointer outline-none"
            >
              <circle cx={tgtPt.x} cy={tgtPt.y} r="3.5" fill="#8657E8" />
              <circle
                cx={currPt.x}
                cy={currPt.y}
                r={hoveredIndex === idx ? "5.5" : "4"}
                fill="#3478F6"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

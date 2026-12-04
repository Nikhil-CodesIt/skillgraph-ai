import { useState } from "react";
import type { SkillGapItem } from "../../types/domain";

interface SkillGraphNetworkProps {
  studentName: string;
  careerTitle?: string;
  items: SkillGapItem[];
  recommendedNextSkillIds?: string[];
}

export function SkillGraphNetwork({
  studentName,
  careerTitle = "Target Role",
  items,
  recommendedNextSkillIds = [],
}: SkillGraphNetworkProps) {
  const nodes = items.slice(0, 6);
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.skillId ?? "");

  const cx = 230;
  const cy = 152;
  const rx = 148;
  const ry = 98;

  const selectedNode = nodes.find((n) => n.skillId === selectedId) ?? nodes[0] ?? null;
  const nextSet = new Set(
    recommendedNextSkillIds.length > 0
      ? recommendedNextSkillIds
      : items
          .filter((i) => i.gap > 0)
          .sort((a, b) => b.priorityScore - a.priorityScore)
          .slice(0, 2)
          .map((i) => i.skillId)
  );

  const getNodeCategory = (node: SkillGapItem) => {
    if (node.gap === 0) return { label: "Current Skill (Met)", color: "#19B99A", badgeBg: "bg-[#19B99A]/20 text-[#6EE7CC]" };
    if (nextSet.has(node.skillId)) return { label: "Recommended Next", color: "#8657E8", badgeBg: "bg-[#8657E8]/20 text-[#D8C7FF]" };
    if (node.currentLevel === 0) return { label: "Missing Skill", color: "#E05252", badgeBg: "bg-[#E05252]/20 text-[#FCA5A5]" };
    return { label: "Required Skill Gap", color: "#3478F6", badgeBg: "bg-[#3478F6]/20 text-[#93C5FD]" };
  };

  // Build ordered growth path among weak nodes
  const weakPathNodes = nodes
    .map((node, idx) => ({ node, idx }))
    .filter(({ node }) => node.gap > 0)
    .sort((a, b) => b.node.priorityScore - a.node.priorityScore);

  const getNodeCoords = (idx: number) => {
    const angle = (Math.PI * 2 * idx) / Math.max(1, nodes.length) - Math.PI / 2;
    return {
      nx: cx + rx * Math.cos(angle),
      ny: cy + ry * Math.sin(angle),
    };
  };

  return (
    <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
      <div className="relative overflow-hidden rounded-xl border border-[#243B6E] bg-[#101D3A] p-4 lg:col-span-8">
        {/* Legend + Career Target Header */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-200">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#19B99A]" /> Current Skill
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E05252]" /> Missing Skill
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3478F6]" /> Required Skill
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8657E8]" /> Recommended Next
            </span>
          </div>
          <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-0.5 font-semibold text-white">
            Target: {careerTitle.split("(")[0]?.trim()}
          </span>
        </div>

        <svg
          viewBox="0 0 460 304"
          role="img"
          aria-label="Interactive SkillGraph network connecting student profile to current, missing, and recommended next skills"
          className="w-full"
        >
          <defs>
            <linearGradient id="edgeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3478F6" />
              <stop offset="100%" stopColor="#8657E8" />
            </linearGradient>
            <marker
              id="growthArrow"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#B699F5" />
            </marker>
          </defs>

          {/* Subtle architectural ring */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="#1E335E"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          {/* Radial Skill Requirement Edges */}
          {nodes.map((node, idx) => {
            const { nx, ny } = getNodeCoords(idx);
            const isSelected = node.skillId === selectedNode?.skillId;
            const cat = getNodeCategory(node);
            return (
              <line
                key={`edge-${node.skillId}`}
                x1={cx}
                y1={cy}
                x2={nx}
                y2={ny}
                stroke={node.gap === 0 ? "#19B99A" : cat.color}
                strokeWidth={isSelected ? "2.6" : "1.5"}
                strokeOpacity={isSelected ? "0.95" : "0.6"}
                strokeDasharray={node.gap > 0 ? "5 4" : undefined}
              />
            );
          })}

          {/* Sequential Growth Path Arrows between Top Weak Nodes */}
          {weakPathNodes.slice(0, 3).map((entry, stepIdx) => {
            const nextEntry = weakPathNodes[stepIdx + 1];
            if (!nextEntry) return null;
            const from = getNodeCoords(entry.idx);
            const to = getNodeCoords(nextEntry.idx);
            return (
              <line
                key={`growth-${entry.node.skillId}-${nextEntry.node.skillId}`}
                x1={from.nx}
                y1={from.ny}
                x2={to.nx}
                y2={to.ny}
                stroke="#B699F5"
                strokeWidth="1.5"
                strokeOpacity="0.7"
                strokeDasharray="3 3"
                markerEnd="url(#growthArrow)"
              />
            );
          })}

          {/* Center Student Profile + Career Target Hub */}
          <g>
            <circle cx={cx} cy={cy} r="40" fill="#0D1831" stroke="#3478F6" strokeWidth="2.2" />
            <text
              x={cx}
              y={cy - 7}
              textAnchor="middle"
              className="fill-white text-[11px] font-bold"
            >
              {studentName.split(" ")[0]}
            </text>
            <text
              x={cx}
              y={cy + 6}
              textAnchor="middle"
              className="fill-slate-300 text-[8.5px] font-medium"
            >
              Career Target
            </text>
            <text
              x={cx}
              y={cy + 18}
              textAnchor="middle"
              className="fill-[#19B99A] text-[8.5px] font-semibold"
            >
              Growth Hub
            </text>
          </g>

          {/* Connected Skill Nodes */}
          {nodes.map((node, idx) => {
            const { nx, ny } = getNodeCoords(idx);
            const isSelected = node.skillId === selectedNode?.skillId;
            const label =
              node.skillName.split("&")[0]?.trim().split(" ").slice(0, 2).join(" ") ?? node.skillName;
            const cat = getNodeCategory(node);

            return (
              <g
                key={node.skillId}
                role="button"
                tabIndex={0}
                aria-label={`${node.skillName}: ${cat.label}, level ${node.currentLevel} of ${node.targetLevel}`}
                onClick={() => setSelectedId(node.skillId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(node.skillId);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={nx - 56}
                  y={ny - 20}
                  width="112"
                  height="40"
                  rx="8"
                  fill={isSelected ? "#3478F6" : "#152548"}
                  stroke={isSelected ? "#FFFFFF" : cat.color}
                  strokeWidth={isSelected ? "2" : "1.5"}
                />
                <circle cx={nx - 44} cy={ny - 6} r="3.5" fill={cat.color} />
                <text
                  x={nx + 3}
                  y={ny - 3}
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold"
                >
                  {label}
                </text>
                <text
                  x={nx}
                  y={ny + 11}
                  textAnchor="middle"
                  className="fill-slate-200 font-mono text-[9px]"
                >
                  {node.currentLevel}/{node.targetLevel} · Wt {node.importance}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Node Inspector Panel */}
      <div className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface-muted)]/60 p-5 lg:col-span-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8657E8] dark:text-[#B699F5]">
          Node Inspector
        </p>
        {selectedNode ? (
          <div className="mt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[var(--sg-text)]">
                {selectedNode.skillName}
              </h3>
              <span
                className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
                style={{ backgroundColor: getNodeCategory(selectedNode).color }}
              >
                {getNodeCategory(selectedNode).label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-2.5">
                <p className="text-[10px] text-[var(--sg-text-muted)]">Current / Target</p>
                <p className="mt-0.5 font-mono font-bold tabular-nums text-[#3478F6]">
                  {selectedNode.currentLevel} / {selectedNode.targetLevel}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-2.5">
                <p className="text-[10px] text-[var(--sg-text-muted)]">Priority Score</p>
                <p className="mt-0.5 font-mono font-bold tabular-nums text-[#8657E8]">
                  {selectedNode.priorityScore}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[var(--sg-text-secondary)]">
              {selectedNode.reasoning}
            </p>
            <p className="text-[11px] text-[var(--sg-text-muted)]">
              Dashed violet arrows highlight the recommended growth path order across weak skills.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

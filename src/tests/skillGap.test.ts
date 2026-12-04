import { describe, expect, it } from "vitest";
import { SEED_CAREERS } from "../data/taxonomy";
import { buildRoadmapFromSkillGaps } from "../services/roadmapGenerator";
import type { StudentSkill } from "../types/domain";
import { computeSkillGapAnalysis } from "../utils/skillGap";

describe("computeSkillGapAnalysis", () => {
  const dataAnalyst = SEED_CAREERS.find((c) => c.id === "data-analyst")!;

  it("computes exact weighted match percentage and ranks gaps by importance and requirement type", () => {
    const skills: StudentSkill[] = [
      { skillId: "sql", currentLevel: 2, updatedAt: "2026-12-01T00:00:00Z" }, // imp 5, target 4 -> 10/20
      { skillId: "pandas-numpy", currentLevel: 1, updatedAt: "2026-12-01T00:00:00Z" }, // imp 5, target 3 -> 5/15
      { skillId: "data-viz", currentLevel: 3, updatedAt: "2026-12-01T00:00:00Z" }, // imp 4, target 3 -> 12/12 (met)
      { skillId: "statistics", currentLevel: 2, updatedAt: "2026-12-01T00:00:00Z" }, // imp 4, target 3 -> 8/12
      { skillId: "python", currentLevel: 3, updatedAt: "2026-12-01T00:00:00Z" }, // imp 4, target 3 -> 12/12 (met)
      { skillId: "git-ci", currentLevel: 0, updatedAt: "2026-12-01T00:00:00Z" }, // imp 2, target 2 -> 0/4
    ];

    const result = computeSkillGapAnalysis(skills, dataAnalyst);

    // Total earned = 10 + 5 + 12 + 8 + 12 + 0 = 47
    // Total possible = 20 + 15 + 12 + 12 + 12 + 4 = 75
    // Match = round(47/75 * 100) = 63%
    expect(result.totalEarnedWeight).toBe(47);
    expect(result.totalPossibleWeight).toBe(75);
    expect(result.matchPercentage).toBe(63);

    // SQL (gap 2, imp 5, req) and Pandas (gap 2, imp 5, req) tie at priority 15
    expect(result.rankedGaps.length).toBe(4);
    expect(result.rankedGaps[0]?.priorityScore).toBe(15);
    expect(result.rankedGaps.some((g) => g.skillId === "python")).toBe(false);
  });

  it("caps credit at targetLevel when a student exceeds target proficiency", () => {
    const overqualified: StudentSkill[] = dataAnalyst.skills.map((s) => ({
      skillId: s.skillId,
      currentLevel: 4,
      updatedAt: "2026-12-01T00:00:00Z",
    }));

    const result = computeSkillGapAnalysis(overqualified, dataAnalyst);
    expect(result.matchPercentage).toBe(100);
    expect(result.rankedGaps).toHaveLength(0);
  });

  it("generates ordered roadmap steps with explainable reasoning", () => {
    const skills: StudentSkill[] = [
      { skillId: "sql", currentLevel: 1, updatedAt: "2026-12-01T00:00:00Z" },
    ];
    const analysis = computeSkillGapAnalysis(skills, dataAnalyst);
    const roadmap = buildRoadmapFromSkillGaps(analysis);

    expect(roadmap.steps.length).toBeGreaterThan(0);
    expect(roadmap.steps[0]?.priorityRank).toBe(1);
    expect(roadmap.steps[0]?.reasoning).toContain("Gap of");
  });
});

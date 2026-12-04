import type { Career, SkillGapItem, SkillGapResult, StudentSkill } from "../types/domain";

export const SKILL_LEVEL_LABELS: Record<number, string> = {
  0: "0 · Unfamiliar",
  1: "1 · Awareness",
  2: "2 · Guided Practice",
  3: "3 · Independent",
  4: "4 · Production Mastery",
};

/**
 * Explicit Skill Gap Scoring Engine
 *
 * Formula:
 *   Per skill i:
 *     gap_i = max(0, targetLevel_i - currentLevel_i)
 *     earnedWeight_i = importance_i * min(currentLevel_i, targetLevel_i)
 *     possibleWeight_i = importance_i * targetLevel_i
 *
 *   Overall weighted match percentage:
 *     matchPercentage = round((sum(earnedWeight_i) / sum(possibleWeight_i)) * 100)
 *
 * Fairness Invariant:
 *   This function accepts ONLY technical skill levels and career requirements.
 *   Name, gender, college tier, and geographic location are structurally excluded.
 */
export function computeSkillGapAnalysis(
  studentSkills: readonly StudentSkill[],
  career: Career
): SkillGapResult {
  const skillMap = new Map<string, number>();
  for (const s of studentSkills) {
    skillMap.set(s.skillId, Math.max(0, Math.min(4, s.currentLevel)));
  }

  let totalEarnedWeight = 0;
  let totalPossibleWeight = 0;
  let requiredEarnedWeight = 0;
  let requiredPossibleWeight = 0;

  const items: SkillGapItem[] = career.skills.map((req) => {
    const currentLevel = skillMap.get(req.skillId) ?? 0;
    const targetLevel = req.targetLevel;
    const gap = Math.max(0, targetLevel - currentLevel);

    const cappedCurrent = Math.min(currentLevel, targetLevel);
    const weightedPointsEarned = req.importance * cappedCurrent;
    const weightedPointsPossible = req.importance * targetLevel;

    totalEarnedWeight += weightedPointsEarned;
    totalPossibleWeight += weightedPointsPossible;

    if (req.requirementType === "required") {
      requiredEarnedWeight += weightedPointsEarned;
      requiredPossibleWeight += weightedPointsPossible;
    }

    const requiredMultiplier = req.requirementType === "required" ? 1.5 : 1.0;
    const priorityScore = Number((gap * req.importance * requiredMultiplier).toFixed(2));

    const reasoning =
      gap === 0
        ? `Meets or exceeds target (${currentLevel}/4 vs target ${targetLevel}/4). Contributes ${weightedPointsEarned}/${weightedPointsPossible} weighted points.`
        : `Gap of ${gap} level${gap > 1 ? "s" : ""} (${currentLevel}/4 -> ${targetLevel}/4). Weighted by importance ${req.importance}/5 (${req.requirementType === "required" ? "Required" : "Nice to have"}), yielding priority score ${priorityScore}.`;

    return {
      skillId: req.skillId,
      skillName: req.skillName,
      importance: req.importance,
      requirementType: req.requirementType,
      currentLevel,
      targetLevel,
      gap,
      weightedPointsEarned,
      weightedPointsPossible,
      priorityScore,
      reasoning,
      rationale: req.rationale,
    };
  });

  const matchPercentage =
    totalPossibleWeight > 0 ? Math.round((totalEarnedWeight / totalPossibleWeight) * 100) : 0;

  const requiredMatchPercentage =
    requiredPossibleWeight > 0
      ? Math.round((requiredEarnedWeight / requiredPossibleWeight) * 100)
      : matchPercentage;

  const rankedGaps = [...items]
    .filter((item) => item.gap > 0)
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      if (a.requirementType !== b.requirementType) {
        return a.requirementType === "required" ? -1 : 1;
      }
      return b.importance - a.importance;
    });

  return {
    careerId: career.id,
    careerTitle: career.title,
    matchPercentage,
    requiredMatchPercentage,
    totalEarnedWeight,
    totalPossibleWeight,
    items,
    rankedGaps,
    formulaSummary: `(${totalEarnedWeight} earned weight / ${totalPossibleWeight} possible weight) × 100 = ${matchPercentage}%`,
    fairnessGuarantee:
      "Fairness verified: Scoring uses only technical skill proficiency (0–4) and role importance weights (1–5). Name, gender, college tier, and location are excluded.",
  };
}

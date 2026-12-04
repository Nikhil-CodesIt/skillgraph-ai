import {
  PRACTICE_PROBLEM_BANK,
  PROJECT_RECOMMENDATION_BANK,
  SKILL_DOMAIN_META,
} from "../data/prescriptionCatalog";
import type {
  CareerImpactScenario,
  LearningDoctorDiagnosis,
  LearningStage,
  PracticeProblem,
  ProjectRecommendation,
  WeakSkillPrescription,
} from "../schemas/prescription";
import type {
  Career,
  RoadmapStepStatus,
  SkillGapResult,
  StudentProfile,
  StudentSkill,
} from "../types/domain";
import { computeSkillGapAnalysis } from "./skillGap";

export interface UploadedCertificate {
  id: string;
  title: string;
  issuer: string;
  skillId: string;
  uploadedAt: string;
}

export function getShortSkillLabel(skillName: string): string {
  const amp = skillName.split("&")[0]?.trim() ?? skillName;
  const comma = amp.split(",")[0]?.trim() ?? amp;
  return comma;
}

export function evaluatePrerequisites(
  skillId: string,
  skillName: string,
  studentSkills: readonly StudentSkill[]
): {
  prerequisites: Array<{ concept: string; met: boolean }>;
  missingWarning: string | null;
} {
  const levelMap = new Map<string, number>();
  for (const s of studentSkills) {
    levelMap.set(s.skillId, s.currentLevel);
  }

  const meta = SKILL_DOMAIN_META[skillId];
  const rawPrereqs = meta?.prerequisites ?? [{ concept: "Programming & Problem Solving Basics" }];
  const selfLevel = levelMap.get(skillId) ?? 0;

  const prerequisites = rawPrereqs.map((prereq) => {
    if (prereq.skillId) {
      return {
        concept: prereq.concept,
        met: (levelMap.get(prereq.skillId) ?? 0) >= 2,
      };
    }

    // For foundational concepts without a direct taxonomy ID, verify parent proficiency or linked foundations
    if (skillId === "react") {
      const jsMet = (levelMap.get("ts-js") ?? 0) >= 2;
      return {
        concept: prereq.concept,
        met: selfLevel >= 2 || jsMet,
      };
    }

    const anyFoundationMet =
      selfLevel >= 2 ||
      (levelMap.get("python") ?? 0) >= 2 ||
      (levelMap.get("ts-js") ?? 0) >= 2 ||
      (levelMap.get("java") ?? 0) >= 2;

    return {
      concept: prereq.concept,
      met: anyFoundationMet,
    };
  });

  const hasMissing = prerequisites.some((p) => !p.met);
  const shortName = getShortSkillLabel(skillName);

  return {
    prerequisites,
    missingWarning: hasMissing
      ? `You should learn these concepts before starting ${shortName}.`
      : null,
  };
}

export function generateWeakSkillPrescriptions(
  profile: StudentProfile,
  career: Career,
  analysis: SkillGapResult
): WeakSkillPrescription[] {
  const baselineMatch = analysis.matchPercentage;

  return analysis.rankedGaps.map((item) => {
    const meta = SKILL_DOMAIN_META[item.skillId];
    const domain = meta?.domain ?? "Software Engineering";
    const industryDemandScore = meta?.industryDemandScore ?? 85;
    const baseHoursPerLevel = meta?.baseHoursPerLevel ?? 12;

    const gapPercentage =
      item.targetLevel > 0 ? Math.round((item.gap / item.targetLevel) * 100) : 0;

    const learningPriority: WeakSkillPrescription["learningPriority"] =
      item.priorityScore >= 12
        ? "Critical"
        : item.priorityScore >= 8
          ? "High"
          : item.priorityScore >= 4
            ? "Medium"
            : "Low";

    const estimatedLearningHours = Math.max(4, item.gap * baseHoursPerLevel);

    // Simulate raising only this skill to targetLevel to get exact readiness delta
    const simulatedSkills: StudentSkill[] = [
      ...profile.skills.filter((s) => s.skillId !== item.skillId),
      {
        skillId: item.skillId,
        currentLevel: Math.max(item.currentLevel, item.targetLevel),
        updatedAt: new Date().toISOString(),
      },
    ];
    const afterAnalysis = computeSkillGapAnalysis(simulatedSkills, career);
    const careerImpactScore = Math.max(0, afterAnalysis.matchPercentage - baselineMatch);
    const expectedImprovement = `${baselineMatch}% → ${afterAnalysis.matchPercentage}% (+${careerImpactScore}%)`;

    const { prerequisites, missingWarning } = evaluatePrerequisites(
      item.skillId,
      item.skillName,
      profile.skills
    );

    const resources = meta?.resources ?? [
      {
        title: `${getShortSkillLabel(item.skillName)} Roadmap & Docs`,
        provider: "roadmap.sh",
        type: "Learning Roadmap",
        url: "https://roadmap.sh/",
        free: true,
      },
    ];

    return {
      skillId: item.skillId,
      skillName: item.skillName,
      domain,
      currentLevel: item.currentLevel,
      targetLevel: item.targetLevel,
      gapPercentage,
      industryDemandScore,
      learningPriority,
      estimatedLearningHours,
      careerImpactScore,
      expectedImprovement,
      prerequisites,
      missingPrerequisitesWarning: missingWarning,
      resources,
    };
  });
}

const ROLE_STAGE_TEMPLATES: Record<
  string,
  Array<{ title: string; skillIds: string[]; hours: number }>
> = {
  "backend-engineer": [
    { title: "Stage 1: Programming Fundamentals", skillIds: ["ts-js", "python"], hours: 14 },
    { title: "Stage 2: Data Structures & Complexity", skillIds: ["dsa"], hours: 20 },
    { title: "Stage 3: Java / Python / Node.js Runtime", skillIds: ["node-express", "python", "java"], hours: 18 },
    { title: "Stage 4: SQL & Relational Databases", skillIds: ["sql"], hours: 16 },
    { title: "Stage 5: REST & GraphQL APIs", skillIds: ["node-express", "testing"], hours: 16 },
    { title: "Stage 6: Authentication & OWASP Security", skillIds: ["security-basics"], hours: 14 },
    { title: "Stage 7: System Design & Caching", skillIds: ["system-design", "nosql-redis"], hours: 18 },
    { title: "Stage 8: Docker & Cloud Deployment", skillIds: ["docker-cloud", "git-ci"], hours: 16 },
  ],
  "frontend-developer": [
    { title: "Stage 1: Semantic HTML & Responsive CSS", skillIds: ["html-css-a11y"], hours: 12 },
    { title: "Stage 2: JavaScript ES6 & TypeScript", skillIds: ["ts-js"], hours: 16 },
    { title: "Stage 3: DOM, Async Fetching & Browser State", skillIds: ["ts-js"], hours: 12 },
    { title: "Stage 4: React Components & Hooks", skillIds: ["react"], hours: 20 },
    { title: "Stage 5: Next.js & Routing Architecture", skillIds: ["react"], hours: 16 },
    { title: "Stage 6: WCAG Accessibility & Design Polish", skillIds: ["html-css-a11y"], hours: 10 },
    { title: "Stage 7: Vitest & Playwright E2E Testing", skillIds: ["testing"], hours: 14 },
    { title: "Stage 8: GitHub Actions CI & Deployment", skillIds: ["git-ci"], hours: 10 },
  ],
  "data-analyst": [
    { title: "Stage 1: Relational Tables & SQL Basics", skillIds: ["sql"], hours: 12 },
    { title: "Stage 2: Window Functions & CTE Tuning", skillIds: ["sql"], hours: 14 },
    { title: "Stage 3: Python Programming Foundations", skillIds: ["python"], hours: 14 },
    { title: "Stage 4: Pandas & NumPy Data Cleaning", skillIds: ["pandas-numpy"], hours: 16 },
    { title: "Stage 5: Descriptive & Inferential Statistics", skillIds: ["statistics"], hours: 14 },
    { title: "Stage 6: A/B Testing & Experiment Analysis", skillIds: ["statistics"], hours: 12 },
    { title: "Stage 7: BI Dashboards (Power BI / Tableau)", skillIds: ["data-viz"], hours: 14 },
    { title: "Stage 8: Versioned Portfolio Case Studies", skillIds: ["git-ci"], hours: 10 },
  ],
};

export function generateLearningStages(
  career: Career,
  analysis: SkillGapResult
): LearningStage[] {
  const itemMap = new Map(analysis.items.map((i) => [i.skillId, i]));
  const template = ROLE_STAGE_TEMPLATES[career.id];

  if (template) {
    let foundCurrent = false;
    return template.map((stage, index) => {
      const matchedItems = stage.skillIds
        .map((id) => itemMap.get(id))
        .filter((v): v is NonNullable<typeof v> => Boolean(v));

      const allMet =
        matchedItems.length > 0
          ? matchedItems.every((m) => m.gap === 0)
          : false;

      let status: LearningStage["status"] = "Upcoming";
      if (allMet) {
        status = "Completed";
      } else if (!foundCurrent) {
        status = "Current Focus";
        foundCurrent = true;
      }

      return {
        stageNumber: index + 1,
        title: stage.title,
        focusSkills:
          matchedItems.length > 0
            ? matchedItems.map((m) => getShortSkillLabel(m.skillName))
            : stage.skillIds,
        status,
        estimatedHours: stage.hours,
      };
    });
  }

  // Dynamic 6-to-8 stage path for any of the 12 careers
  const ordered = [...analysis.items].sort((a, b) => {
    if (a.requirementType !== b.requirementType) {
      return a.requirementType === "required" ? -1 : 1;
    }
    return b.importance - a.importance;
  });

  let currentAssigned = false;
  return ordered.map((item, idx) => {
    let status: LearningStage["status"] = "Upcoming";
    if (item.gap === 0) {
      status = "Completed";
    } else if (!currentAssigned) {
      status = "Current Focus";
      currentAssigned = true;
    }
    const meta = SKILL_DOMAIN_META[item.skillId];
    return {
      stageNumber: idx + 1,
      title: `Stage ${idx + 1}: ${getShortSkillLabel(item.skillName)}`,
      focusSkills: [item.skillName],
      status,
      estimatedHours: Math.max(8, Math.max(1, item.gap) * (meta?.baseHoursPerLevel ?? 12)),
    };
  });
}

export function buildLearningDoctorDiagnosis(
  profile: StudentProfile,
  career: Career,
  analysis: SkillGapResult,
  prescriptions: WeakSkillPrescription[]
): LearningDoctorDiagnosis {
  const currentReadiness = analysis.matchPercentage;
  const topThree = prescriptions.slice(0, 3);
  const topIds = new Set(topThree.map((p) => p.skillId));

  const simulatedTopSkills: StudentSkill[] = career.skills.map((req) => {
    const existing = profile.skills.find((s) => s.skillId === req.skillId);
    const current = existing?.currentLevel ?? 0;
    const boosted = topIds.has(req.skillId) ? Math.max(current, req.targetLevel) : current;
    return {
      skillId: req.skillId,
      currentLevel: boosted,
      updatedAt: new Date().toISOString(),
    };
  });

  const projectedAnalysis = computeSkillGapAnalysis(simulatedTopSkills, career);
  const projectedReadiness = projectedAnalysis.matchPercentage;
  const estimatedTotalHours = prescriptions.reduce((sum, p) => sum + p.estimatedLearningHours, 0);
  const weeklyHours = Math.max(4, profile.weeklyHoursAvailable || 10);
  const estimatedWeeksToJobReady = Number((estimatedTotalHours / weeklyHours).toFixed(1));

  const rootCauses: string[] = [];
  if (prescriptions.length === 0) {
    rootCauses.push("All core role targets are currently met or exceeded.");
  } else {
    for (const p of topThree) {
      rootCauses.push(
        `${getShortSkillLabel(p.skillName)} is at level ${p.currentLevel}/${p.targetLevel} (${p.gapPercentage}% gap, +${p.careerImpactScore}% readiness upside).`
      );
    }
    const missingPrereqCount = prescriptions.filter((p) => p.missingPrerequisitesWarning).length;
    if (missingPrereqCount > 0) {
      rootCauses.push(
        `${missingPrereqCount} weak skill(s) have unmet foundational prerequisites that should be cleared first.`
      );
    }
  }

  const recommendedActions: string[] =
    prescriptions.length === 0
      ? [
          "Ship an advanced portfolio capstone and verify automated tests.",
          "Practice timed interview problems and apply to matching roles.",
        ]
      : [
          ...topThree.map(
            (p) =>
              `Close ${getShortSkillLabel(p.skillName)} (${p.expectedImprovement}) via ${p.estimatedLearningHours}h guided study.`
          ),
          "Solve 3+ targeted coding challenges and build 1 portfolio project to trigger readiness regeneration.",
        ];

  const summary =
    prescriptions.length === 0
      ? `Readiness for ${career.title} is ${currentReadiness}%. Maintain momentum with production capstones and mock interviews.`
      : `Readiness for ${career.title} is ${currentReadiness}%. Closing your top ${topThree.length} gap(s) lifts match to ${projectedReadiness}% (${currentReadiness}% → ${projectedReadiness}%). Complete roadmap requires ~${estimatedTotalHours}h (~${estimatedWeeksToJobReady} weeks at ${weeklyHours}h/week).`;

  return {
    careerTitle: career.title,
    currentReadiness,
    projectedReadiness,
    estimatedTotalHours,
    estimatedWeeksToJobReady,
    rootCauses,
    recommendedActions,
    summary,
  };
}

export function computeCareerImpactSimulation(
  profile: StudentProfile,
  career: Career,
  prescriptions: WeakSkillPrescription[],
  selectedMasteredSkillIds: string[]
): CareerImpactScenario[] {
  const baseAnalysis = computeSkillGapAnalysis(profile.skills, career);
  const baseMatch = baseAnalysis.matchPercentage;

  const scenarios: CareerImpactScenario[] = [
    {
      label: "Current Match",
      skillId: null,
      projectedMatch: baseMatch,
      delta: 0,
    },
  ];

  for (const p of prescriptions.slice(0, 4)) {
    const projectedMatch = Math.min(100, baseMatch + p.careerImpactScore);
    scenarios.push({
      label: `If ${getShortSkillLabel(p.skillName)} is mastered`,
      skillId: p.skillId,
      projectedMatch,
      delta: p.careerImpactScore,
    });
  }

  if (selectedMasteredSkillIds.length > 0) {
    const selectedSet = new Set(selectedMasteredSkillIds);
    const customSkills: StudentSkill[] = career.skills.map((req) => {
      const current = profile.skills.find((s) => s.skillId === req.skillId)?.currentLevel ?? 0;
      return {
        skillId: req.skillId,
        currentLevel: selectedSet.has(req.skillId) ? Math.max(current, req.targetLevel) : current,
        updatedAt: new Date().toISOString(),
      };
    });
    const customRes = computeSkillGapAnalysis(customSkills, career);
    scenarios.push({
      label: `What-If: ${selectedMasteredSkillIds.length} selected skill(s) mastered`,
      skillId: "custom",
      projectedMatch: customRes.matchPercentage,
      delta: Math.max(0, customRes.matchPercentage - baseMatch),
    });
  }

  const fullRoadmapSkills: StudentSkill[] = career.skills.map((req) => ({
    skillId: req.skillId,
    currentLevel: Math.max(
      profile.skills.find((s) => s.skillId === req.skillId)?.currentLevel ?? 0,
      req.targetLevel
    ),
    updatedAt: new Date().toISOString(),
  }));
  const fullRes = computeSkillGapAnalysis(fullRoadmapSkills, career);

  scenarios.push({
    label: "If full roadmap is completed",
    skillId: "all",
    projectedMatch: fullRes.matchPercentage,
    delta: Math.max(0, fullRes.matchPercentage - baseMatch),
  });

  return scenarios;
}

export function recommendPracticeProblems(
  weakSkillIds: readonly string[],
  solvedProblemIds: readonly string[]
): PracticeProblem[] {
  const weakSet = new Set(weakSkillIds);
  const solvedSet = new Set(solvedProblemIds);

  return [...PRACTICE_PROBLEM_BANK].sort((a, b) => {
    const aSolved = solvedSet.has(a.id) ? 1 : 0;
    const bSolved = solvedSet.has(b.id) ? 1 : 0;
    if (aSolved !== bSolved) return aSolved - bSolved;

    const aMatchesWeak = weakSet.has(a.skillTag) ? 1 : 0;
    const bMatchesWeak = weakSet.has(b.skillTag) ? 1 : 0;
    return bMatchesWeak - aMatchesWeak;
  });
}

export function recommendProjects(
  career: Career,
  analysis: SkillGapResult,
  completedProjectIds: readonly string[]
): ProjectRecommendation[] {
  const completedSet = new Set(completedProjectIds);
  const careerCategory = career.category.toLowerCase();
  const weakNames = new Set(analysis.rankedGaps.map((g) => getShortSkillLabel(g.skillName).toLowerCase()));

  return [...PROJECT_RECOMMENDATION_BANK].sort((a, b) => {
    const aDone = completedSet.has(a.id) ? 1 : 0;
    const bDone = completedSet.has(b.id) ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;

    const scoreProject = (proj: ProjectRecommendation) => {
      let score = 0;
      const dom = proj.domain.toLowerCase();
      if (careerCategory.includes("data") && dom.includes("data")) score += 4;
      if (careerCategory.includes("ai") && (dom.includes("machine") || dom.includes("backend"))) score += 4;
      if (careerCategory.includes("software") && (dom.includes("web") || dom.includes("backend"))) score += 3;
      for (const req of proj.requiredSkills) {
        if (weakNames.has(req.toLowerCase())) score += 2;
      }
      return score;
    };

    return scoreProject(b) - scoreProject(a);
  });
}

const PROJECT_SKILL_MAP: Record<string, string[]> = {
  "proj-fe-beginner": ["html-css-a11y", "ts-js"],
  "proj-fe-inter": ["react", "ts-js", "testing"],
  "proj-fe-adv": ["react", "testing", "git-ci"],
  "proj-be-beginner": ["node-express", "sql"],
  "proj-be-inter": ["security-basics", "docker-cloud", "sql"],
  "proj-be-adv": ["system-design", "docker-cloud", "testing"],
  "proj-ds-inter": ["sql", "pandas-numpy", "statistics", "data-viz"],
  "proj-ml-adv": ["python", "ml-dl", "docker-cloud"],
};

/**
 * Dynamic Regeneration Engine:
 * Converts completed roadmap steps, solved coding challenges, completed projects,
 * and uploaded certificates into deterministic proficiency boosts so readiness score,
 * skill gap rankings, roadmap steps, and recommendations regenerate automatically.
 */
export function applyDynamicRegenerationBoosts(
  profile: StudentProfile,
  solvedProblemIds: readonly string[],
  completedProjectIds: readonly string[],
  certificates: readonly UploadedCertificate[],
  roadmapStatuses: Record<string, RoadmapStepStatus>
): { effectiveProfile: StudentProfile; boostCount: number } {
  const boostBySkill = new Map<string, number>();

  const addBoost = (skillId: string, amount: number) => {
    boostBySkill.set(skillId, (boostBySkill.get(skillId) ?? 0) + amount);
  };

  // 1. Completed roadmap steps
  for (const [stepId, status] of Object.entries(roadmapStatuses)) {
    if (status === "completed") {
      // Step IDs are formatted as "step-<skillId>"
      const skillId = stepId.startsWith("step-") ? stepId.slice(5) : stepId;
      addBoost(skillId, 1);
    }
  }

  // 2. Solved practice problems
  for (const probId of solvedProblemIds) {
    const prob = PRACTICE_PROBLEM_BANK.find((p) => p.id === probId);
    if (prob) {
      addBoost(prob.skillTag, 1);
    }
  }

  // 3. Completed projects
  for (const projId of completedProjectIds) {
    const mappedSkills = PROJECT_SKILL_MAP[projId] ?? [];
    for (const skillId of mappedSkills) {
      addBoost(skillId, 1);
    }
  }

  // 4. Uploaded certificates
  for (const cert of certificates) {
    addBoost(cert.skillId, 1);
  }

  if (boostBySkill.size === 0) {
    return { effectiveProfile: profile, boostCount: 0 };
  }

  const now = new Date().toISOString();
  const nextSkillsMap = new Map<string, StudentSkill>();
  for (const s of profile.skills) {
    nextSkillsMap.set(s.skillId, { ...s });
  }

  let boostCount = 0;
  for (const [skillId, boost] of boostBySkill.entries()) {
    const existing = nextSkillsMap.get(skillId);
    const baseLevel = existing?.currentLevel ?? 0;
    const effectiveLevel = Math.min(4, baseLevel + boost);
    if (effectiveLevel > baseLevel) {
      boostCount += 1;
    }
    nextSkillsMap.set(skillId, {
      skillId,
      currentLevel: effectiveLevel,
      updatedAt: now,
    });
  }

  return {
    effectiveProfile: {
      ...profile,
      skills: Array.from(nextSkillsMap.values()),
    },
    boostCount,
  };
}

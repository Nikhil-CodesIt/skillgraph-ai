import { describe, expect, it } from "vitest";
import {
  PRACTICE_PROBLEM_BANK,
  PROJECT_RECOMMENDATION_BANK,
  SUPPORTED_DOMAIN_CATALOG,
} from "../data/prescriptionCatalog";
import { SEED_CAREERS } from "../data/taxonomy";
import { DEMO_PERSONAS } from "../mocks/fixtures";
import { PracticeProblemSchema, ProjectRecommendationSchema } from "../schemas/prescription";
import {
  applyDynamicRegenerationBoosts,
  buildLearningDoctorDiagnosis,
  computeCareerImpactSimulation,
  evaluatePrerequisites,
  generateLearningStages,
  generateWeakSkillPrescriptions,
  recommendPracticeProblems,
  recommendProjects,
} from "../utils/prescriptionEngine";
import { computeSkillGapAnalysis } from "../utils/skillGap";

describe("Universal AI Skill Prescription Engine", () => {
  it("validates 9 supported domains, 12 career roles, 5 coding platforms, and project catalog contracts", () => {
    expect(SUPPORTED_DOMAIN_CATALOG).toHaveLength(9);
    expect(SEED_CAREERS.length).toBeGreaterThanOrEqual(12);

    const platforms = new Set(PRACTICE_PROBLEM_BANK.map((p) => p.platform));
    expect(platforms.has("LeetCode")).toBe(true);
    expect(platforms.has("CodeChef")).toBe(true);
    expect(platforms.has("HackerRank")).toBe(true);
    expect(platforms.has("Codeforces")).toBe(true);
    expect(platforms.has("Project Euler")).toBe(true);

    for (const prob of PRACTICE_PROBLEM_BANK) {
      expect(() => PracticeProblemSchema.parse(prob)).not.toThrow();
    }
    for (const proj of PROJECT_RECOMMENDATION_BANK) {
      expect(() => ProjectRecommendationSchema.parse(proj)).not.toThrow();
    }
  });

  it("flags missing React prerequisites and emits required guidance message", () => {
    const beginnerCheck = evaluatePrerequisites("react", "React & Next.js Architecture", [
      { skillId: "html-css-a11y", currentLevel: 1, updatedAt: "2026-01-01T00:00:00Z" },
      { skillId: "ts-js", currentLevel: 1, updatedAt: "2026-01-01T00:00:00Z" },
    ]);

    expect(beginnerCheck.missingWarning).toBe(
      "You should learn these concepts before starting React."
    );
    expect(beginnerCheck.prerequisites.some((p) => p.concept === "HTML" && !p.met)).toBe(true);
    expect(beginnerCheck.prerequisites.some((p) => p.concept === "JavaScript ES6" && !p.met)).toBe(true);

    const readyCheck = evaluatePrerequisites("react", "React & Next.js Architecture", [
      { skillId: "html-css-a11y", currentLevel: 2, updatedAt: "2026-01-01T00:00:00Z" },
      { skillId: "ts-js", currentLevel: 3, updatedAt: "2026-01-01T00:00:00Z" },
    ]);
    expect(readyCheck.missingWarning).toBeNull();
    expect(readyCheck.prerequisites.every((p) => p.met)).toBe(true);
  });

  it("generates weak-skill prescriptions, 8-stage learning path, Learning Doctor report, and impact simulation", () => {
    const nikhil = DEMO_PERSONAS.nikhil!;
    const backendCareer = SEED_CAREERS.find((c) => c.id === "backend-engineer")!;
    const analysis = computeSkillGapAnalysis(nikhil.profile.skills, backendCareer);

    expect(analysis.matchPercentage).toBe(54);

    const prescriptions = generateWeakSkillPrescriptions(
      nikhil.profile,
      backendCareer,
      analysis
    );
    expect(prescriptions.length).toBeGreaterThan(0);

    const topGap = prescriptions[0]!;
    expect(topGap.gapPercentage).toBeGreaterThan(0);
    expect(topGap.industryDemandScore).toBeGreaterThan(80);
    expect(topGap.careerImpactScore).toBeGreaterThan(0);
    expect(topGap.expectedImprovement).toContain("54% →");
    expect(topGap.resources.length).toBeGreaterThan(0);

    const stages = generateLearningStages(backendCareer, analysis);
    expect(stages).toHaveLength(8);
    expect(stages.some((s) => s.status === "Current Focus")).toBe(true);

    const doctor = buildLearningDoctorDiagnosis(
      nikhil.profile,
      backendCareer,
      analysis,
      prescriptions
    );
    expect(doctor.currentReadiness).toBe(54);
    expect(doctor.projectedReadiness).toBeGreaterThan(54);
    expect(doctor.estimatedTotalHours).toBeGreaterThan(0);
    expect(doctor.rootCauses.length).toBeGreaterThan(0);

    const sim = computeCareerImpactSimulation(
      nikhil.profile,
      backendCareer,
      prescriptions,
      [topGap.skillId]
    );
    expect(sim[0]?.projectedMatch).toBe(54);
    expect(sim[sim.length - 1]?.projectedMatch).toBe(100);
  });

  it("dynamically regenerates skill scores, problems, and projects upon completion events", () => {
    const nikhil = DEMO_PERSONAS.nikhil!;
    const backendCareer = SEED_CAREERS.find((c) => c.id === "backend-engineer")!;
    const baseAnalysis = computeSkillGapAnalysis(nikhil.profile.skills, backendCareer);

    const { effectiveProfile, boostCount } = applyDynamicRegenerationBoosts(
      nikhil.profile,
      ["prob-lc-176"],
      ["proj-be-inter"],
      [
        {
          id: "cert-1",
          title: "Backend Node.js Architecture",
          issuer: "Coursera",
          skillId: "node-express",
          uploadedAt: "2026-02-01T00:00:00Z",
        },
      ],
      { "step-dsa": "completed" }
    );

    expect(boostCount).toBeGreaterThanOrEqual(3);
    const regeneratedAnalysis = computeSkillGapAnalysis(effectiveProfile.skills, backendCareer);
    expect(regeneratedAnalysis.matchPercentage).toBeGreaterThan(baseAnalysis.matchPercentage);

    const rankedProblems = recommendPracticeProblems(
      regeneratedAnalysis.rankedGaps.map((g) => g.skillId),
      ["prob-lc-176"]
    );
    expect(rankedProblems[rankedProblems.length - 1]?.id).toBe("prob-lc-176");

    const rankedProjects = recommendProjects(
      backendCareer,
      regeneratedAnalysis,
      ["proj-be-inter"]
    );
    expect(rankedProjects[rankedProjects.length - 1]?.id).toBe("proj-be-inter");
  });
});

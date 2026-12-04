import { z } from "zod";

export const PracticePlatformSchema = z.enum([
  "LeetCode",
  "CodeChef",
  "HackerRank",
  "Codeforces",
  "Project Euler",
]);

export const PracticeProblemSchema = z.object({
  id: z.string(),
  platform: PracticePlatformSchema,
  problemId: z.string(),
  title: z.string(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  topic: z.string(),
  skillTag: z.string(),
  reason: z.string(),
  url: z.string(),
});

export const ProjectRecommendationSchema = z.object({
  id: z.string(),
  title: z.string(),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  domain: z.string(),
  requiredSkills: z.array(z.string()),
  estimatedHours: z.number().int().positive(),
  resumeImpact: z.string(),
  portfolioImpact: z.string(),
});

export const ResourceTypeSchema = z.enum([
  "YouTube Course",
  "Documentation",
  "Official Guide",
  "Article",
  "Book",
  "Interactive Platform",
  "Learning Roadmap",
]);

export const CuratedResourceSchema = z.object({
  title: z.string(),
  provider: z.string(),
  type: ResourceTypeSchema,
  url: z.string(),
  free: z.boolean(),
});

export const PrerequisiteStatusSchema = z.object({
  concept: z.string(),
  met: z.boolean(),
});

export const WeakSkillPrescriptionSchema = z.object({
  skillId: z.string(),
  skillName: z.string(),
  domain: z.string(),
  currentLevel: z.number().int().min(0).max(4),
  targetLevel: z.number().int().min(0).max(4),
  gapPercentage: z.number().min(0).max(100),
  industryDemandScore: z.number().min(1).max(100),
  learningPriority: z.enum(["Critical", "High", "Medium", "Low"]),
  estimatedLearningHours: z.number().int().positive(),
  careerImpactScore: z.number().min(0).max(100),
  expectedImprovement: z.string(),
  prerequisites: z.array(PrerequisiteStatusSchema),
  missingPrerequisitesWarning: z.string().nullable(),
  resources: z.array(CuratedResourceSchema),
});

export const LearningStageSchema = z.object({
  stageNumber: z.number().int().positive(),
  title: z.string(),
  focusSkills: z.array(z.string()),
  status: z.enum(["Completed", "Current Focus", "Upcoming"]),
  estimatedHours: z.number().int().positive(),
});

export const LearningDoctorDiagnosisSchema = z.object({
  careerTitle: z.string(),
  currentReadiness: z.number().min(0).max(100),
  projectedReadiness: z.number().min(0).max(100),
  estimatedTotalHours: z.number().int().nonnegative(),
  estimatedWeeksToJobReady: z.number().nonnegative(),
  rootCauses: z.array(z.string()),
  recommendedActions: z.array(z.string()),
  summary: z.string(),
});

export const CareerImpactScenarioSchema = z.object({
  label: z.string(),
  skillId: z.string().nullable(),
  projectedMatch: z.number().min(0).max(100),
  delta: z.number(),
});

export const DeepAiPrescriptionSchema = z.object({
  topic: z.string(),
  domain: z.string(),
  promptVersion: z.string(),
  disclaimer: z.string(),
  source: z.enum(["real", "simulated"]),
  whyLearnThis: z.string(),
  prerequisites: z.array(z.string()),
  stages: z.array(
    z.object({
      stage: z.string(),
      objective: z.string(),
      deliverable: z.string(),
    })
  ),
  practiceFocus: z.array(z.string()),
  capstoneProject: z.string(),
});

export type PracticeProblem = z.infer<typeof PracticeProblemSchema>;
export type ProjectRecommendation = z.infer<typeof ProjectRecommendationSchema>;
export type CuratedResource = z.infer<typeof CuratedResourceSchema>;
export type WeakSkillPrescription = z.infer<typeof WeakSkillPrescriptionSchema>;
export type LearningStage = z.infer<typeof LearningStageSchema>;
export type LearningDoctorDiagnosis = z.infer<typeof LearningDoctorDiagnosisSchema>;
export type CareerImpactScenario = z.infer<typeof CareerImpactScenarioSchema>;
export type DeepAiPrescription = z.infer<typeof DeepAiPrescriptionSchema>;

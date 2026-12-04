import { z } from "zod";

export const RoleSchema = z.enum(["student", "mentor", "admin"]);
export const DataSourceSchema = z.enum(["real", "simulated"]);
export const RequirementTypeSchema = z.enum(["required", "nice_to_have"]);
export const SkillLevelSchema = z.number().int().min(0).max(4);
export const ImportanceSchema = z.number().int().min(1).max(5);

export const UserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  fullName: z.string().min(2).max(100),
  role: RoleSchema,
  emailVerified: z.boolean(),
  personaTag: z.enum(["cs_student", "fresher_grad", "career_switcher", "mentor_staff"]),
  avatarUrl: z.string().optional(),
  createdAt: z.string(),
});

export const SkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(["programming", "frontend", "backend", "data", "cloud", "cs_fundamentals", "product"]),
  escoUri: z.string().min(1),
  description: z.string().min(1),
});

export const StudentSkillSchema = z.object({
  skillId: z.string().min(1),
  currentLevel: SkillLevelSchema,
  evidenceNote: z.string().max(240).optional(),
  updatedAt: z.string(),
});

export const ConsentRecordSchema = z.object({
  dpdpAccepted: z.boolean(),
  aiResumeProcessingAccepted: z.boolean(),
  analyticsAccepted: z.boolean(),
  recordedAt: z.string(),
  policyVersion: z.string(),
});

export const StudentProfileSchema = z.object({
  userId: z.string().min(1),
  headline: z.string().min(2).max(140),
  targetCareerId: z.string().min(1),
  educationSummary: z.string().max(200),
  graduationYear: z.number().int().min(2015).max(2032),
  weeklyHoursAvailable: z.number().int().min(2).max(60),
  preferredLanguage: z.enum(["en", "hi"]),
  skills: z.array(StudentSkillSchema),
  consent: ConsentRecordSchema,
  source: DataSourceSchema,
});

export const CareerSkillSchema = z.object({
  skillId: z.string().min(1),
  skillName: z.string().min(1),
  importance: ImportanceSchema,
  requirementType: RequirementTypeSchema,
  targetLevel: SkillLevelSchema,
  rationale: z.string().min(1),
});

export const CareerSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  category: z.enum(["Software Engineering", "Data & Analytics", "AI & Machine Learning", "Cloud & DevOps"]),
  onetCode: z.string().min(1),
  summary: z.string().min(10),
  entrySalaryRangeInr: z.string().min(1),
  demandOutlook: z.enum(["High", "Growing", "Steady"]),
  skills: z.array(CareerSkillSchema).min(1),
  source: DataSourceSchema,
});

export const ResumeSuggestionSchema = z.object({
  section: z.string(),
  priority: z.enum(["high", "medium", "low"]),
  recommendation: z.string(),
  reasoning: z.string(),
  evidenceSnippet: z.string(),
});

export const ResumeAnalysisSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  analyzedAt: z.string(),
  promptVersion: z.string(),
  source: DataSourceSchema,
  disclaimer: z.string(),
  summary: z.string(),
  atsReadinessScore: z.number().min(0).max(100),
  detectedSkills: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  strengths: z.array(z.string()),
  suggestions: z.array(ResumeSuggestionSchema),
});

export const GitHubProfileAnalysisSchema = z.object({
  platform: z.literal("github"),
  username: z.string(),
  displayName: z.string(),
  profileUrl: z.string(),
  publicRepos: z.number().int().nonnegative(),
  followers: z.number().int().nonnegative(),
  totalStars: z.number().int().nonnegative(),
  topLanguages: z.array(
    z.object({
      language: z.string(),
      repoCount: z.number().int().nonnegative(),
    })
  ),
  recentRepos: z.array(
    z.object({
      name: z.string(),
      description: z.string().nullable(),
      language: z.string().nullable(),
      stars: z.number().int().nonnegative(),
      forks: z.number().int().nonnegative(),
      updatedAt: z.string(),
      url: z.string(),
    })
  ),
  inferredSkills: z.array(z.string()),
  fetchedAt: z.string(),
  source: DataSourceSchema,
});

export const CodingPlatformStatsSchema = z.object({
  platform: z.enum(["leetcode", "codechef"]),
  handle: z.string().min(1).max(60),
  problemsSolved: z.number().int().min(0).max(10000),
  rating: z.number().int().min(0).max(4000),
  mediumHardRatio: z.number().min(0).max(100),
  contestCount: z.number().int().min(0).max(1000),
  verifiedMethod: z.enum(["user_submitted", "demo_fixture"]),
  source: DataSourceSchema,
  updatedAt: z.string(),
});

export const OpportunitySchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  workMode: z.enum(["Remote", "Hybrid", "On-site"]),
  opportunityType: z.enum(["Internship", "Full-Time Fresher"]),
  stipendOrCtc: z.string(),
  requiredSkillIds: z.array(z.string()),
  careerId: z.string(),
  postedAt: z.string(),
  providerName: z.string(),
  applyUrl: z.string(),
  source: DataSourceSchema,
});

export const RoadmapStepStatusSchema = z.enum(["not_started", "in_progress", "completed"]);

export const RoadmapResourceSchema = z.object({
  title: z.string(),
  provider: z.string(),
  type: z.enum(["Documentation", "Course", "Practice Project", "Problem Set"]),
  url: z.string(),
  free: z.boolean(),
});

export const RoadmapStepSchema = z.object({
  id: z.string(),
  skillId: z.string(),
  skillName: z.string(),
  phase: z.enum(["Foundation", "Core Fluency", "Production Proof"]),
  priorityRank: z.number().int().positive(),
  estimatedHours: z.number().int().positive(),
  status: RoadmapStepStatusSchema,
  reasoning: z.string(),
  milestoneDeliverable: z.string(),
  resources: z.array(RoadmapResourceSchema),
});

export const RoadmapSchema = z.object({
  id: z.string(),
  careerId: z.string(),
  careerTitle: z.string(),
  generatedAt: z.string(),
  steps: z.array(RoadmapStepSchema),
  source: DataSourceSchema,
});

export const NotificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string(),
  category: z.enum(["roadmap", "skill_gap", "opportunity", "privacy"]),
  read: z.boolean(),
  createdAt: z.string(),
  source: DataSourceSchema,
});

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  requestId: z.string().optional(),
  status: z.number().optional(),
});

export function createApiResponseSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    data: dataSchema,
    meta: z
      .object({
        requestId: z.string().optional(),
      })
      .optional(),
  });
}

export function createPaginatedResponseSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
    source: DataSourceSchema,
  });
}

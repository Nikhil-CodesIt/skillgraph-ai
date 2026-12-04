import { z } from "zod";
import {
  ApiErrorSchema,
  CareerSchema,
  CareerSkillSchema,
  CodingPlatformStatsSchema,
  ConsentRecordSchema,
  DataSourceSchema,
  GitHubProfileAnalysisSchema,
  NotificationSchema,
  OpportunitySchema,
  RequirementTypeSchema,
  ResumeAnalysisSchema,
  ResumeSuggestionSchema,
  RoadmapResourceSchema,
  RoadmapSchema,
  RoadmapStepSchema,
  RoadmapStepStatusSchema,
  RoleSchema,
  SkillLevelSchema,
  SkillSchema,
  StudentProfileSchema,
  StudentSkillSchema,
  UserSchema,
} from "../schemas/domain";

export type Role = z.infer<typeof RoleSchema>;
export type DataSource = z.infer<typeof DataSourceSchema>;
export type RequirementType = z.infer<typeof RequirementTypeSchema>;
export type SkillLevel = z.infer<typeof SkillLevelSchema>;
export type User = z.infer<typeof UserSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type StudentSkill = z.infer<typeof StudentSkillSchema>;
export type ConsentRecord = z.infer<typeof ConsentRecordSchema>;
export type StudentProfile = z.infer<typeof StudentProfileSchema>;
export type CareerSkill = z.infer<typeof CareerSkillSchema>;
export type Career = z.infer<typeof CareerSchema>;
export type ResumeSuggestion = z.infer<typeof ResumeSuggestionSchema>;
export type ResumeAnalysis = z.infer<typeof ResumeAnalysisSchema>;
export type GitHubProfileAnalysis = z.infer<typeof GitHubProfileAnalysisSchema>;
export type CodingPlatformStats = z.infer<typeof CodingPlatformStatsSchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
export type RoadmapStepStatus = z.infer<typeof RoadmapStepStatusSchema>;
export type RoadmapResource = z.infer<typeof RoadmapResourceSchema>;
export type RoadmapStep = z.infer<typeof RoadmapStepSchema>;
export type Roadmap = z.infer<typeof RoadmapSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;

export interface ApiResponse<T> {
  data: T;
  meta?: {
    requestId?: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: DataSource;
}

export type Result<T, E = ApiError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export interface Resume {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  uploadedAt: string;
  extractedText: string;
}

export interface DeveloperProfile {
  github: GitHubProfileAnalysis | null;
  leetcode: CodingPlatformStats | null;
  codechef: CodingPlatformStats | null;
}

export interface SkillGapItem {
  skillId: string;
  skillName: string;
  importance: number;
  requirementType: RequirementType;
  currentLevel: number;
  targetLevel: number;
  gap: number;
  weightedPointsEarned: number;
  weightedPointsPossible: number;
  priorityScore: number;
  reasoning: string;
  rationale: string;
}

export interface SkillGapResult {
  careerId: string;
  careerTitle: string;
  matchPercentage: number;
  requiredMatchPercentage: number;
  totalEarnedWeight: number;
  totalPossibleWeight: number;
  items: SkillGapItem[];
  rankedGaps: SkillGapItem[];
  formulaSummary: string;
  fairnessGuarantee: string;
}

export interface FeatureStatusItem {
  feature: string;
  phase: "MVP" | "Phase 2" | "Phase 3";
  mode: "Real" | "Simulated" | "Hybrid";
  backendNeeded: string;
  status: "Complete" | "Ready for Backend";
}

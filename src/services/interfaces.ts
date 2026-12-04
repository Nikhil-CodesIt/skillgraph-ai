import type { DeepAiPrescription } from "../schemas/prescription";
import type {
  Career,
  CodingPlatformStats,
  GitHubProfileAnalysis,
  Notification,
  Opportunity,
  PaginatedResponse,
  Result,
  ResumeAnalysis,
  Roadmap,
  RoadmapStepStatus,
  Skill,
  SkillGapResult,
  StudentProfile,
  User,
} from "../types/domain";

export interface IAuthService {
  loginWithEmail(email: string, password: string): Promise<Result<User>>;
  signUpWithEmail(email: string, password: string, fullName?: string): Promise<Result<User & { requiresEmailConfirmation?: boolean }>>;
  loginWithDemoPersona(personaKey: string): Promise<Result<User>>;
  requestPasswordReset(email: string): Promise<Result<{ sent: boolean }>>;
  verifyEmail(token: string): Promise<Result<{ verified: boolean }>>;
  logout(): Promise<Result<{ loggedOut: boolean }>>;
}

export interface IStudentProfileService {
  getProfile(userId: string): Promise<Result<StudentProfile>>;
  updateProfile(profile: StudentProfile): Promise<Result<StudentProfile>>;
  exportUserData(userId: string): Promise<Result<string>>;
  deleteAccount(userId: string): Promise<Result<{ deleted: boolean }>>;
}

export interface ICareerService {
  listCareers(): Promise<Result<Career[]>>;
  listSkills(): Promise<Result<Skill[]>>;
}

export interface ISkillGapService {
  analyze(profile: StudentProfile, career: Career): Result<SkillGapResult>;
  askCareerAssistant(params: {
    question: string;
    targetCareerTitle: string;
    matchPercentage: number;
    topGaps: Array<{
      skillName: string;
      currentLevel: number;
      targetLevel: number;
      importance: number;
    }>;
    consentRecorded: boolean;
  }): Promise<Result<{ answer: string; promptVersion: string; disclaimer: string; source: "real" | "simulated" }>>;
}

export interface IResumeService {
  analyzeResume(params: {
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    extractedText: string;
    targetCareerTitle: string;
    requiredSkills: string[];
    consentRecorded: boolean;
  }): Promise<Result<ResumeAnalysis>>;
}

export interface IDevProfileService {
  analyzeGitHub(username: string): Promise<Result<GitHubProfileAnalysis>>;
  saveCodingStats(stats: CodingPlatformStats): Promise<Result<CodingPlatformStats>>;
}

export interface IOpportunitiesService {
  searchOpportunities(params: {
    query: string;
    workMode: string;
    opportunityType: string;
    page: number;
    pageSize: number;
  }): Promise<Result<PaginatedResponse<Opportunity>>>;
}

export interface IRoadmapService {
  generateRoadmap(
    analysis: SkillGapResult,
    existingStatuses?: Record<string, RoadmapStepStatus>
  ): Promise<Result<Roadmap>>;
}

export interface INotificationsService {
  listNotifications(): Promise<Result<Notification[]>>;
}

export interface IPrescriptionService {
  generateDeepPrescription(params: {
    topic: string;
    domain: string;
    currentLevel: number;
    targetCareerTitle: string;
    weeklyHoursAvailable: number;
    consentRecorded: boolean;
  }): Promise<Result<DeepAiPrescription>>;
}

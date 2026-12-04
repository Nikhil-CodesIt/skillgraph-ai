import { z } from "zod";
import { SEED_CAREERS, SKILL_TAXONOMY } from "../data/taxonomy";
import { DEMO_PERSONAS, SEED_NOTIFICATIONS, SEED_OPPORTUNITIES } from "../mocks/fixtures";
import {
  createApiResponseSchema,
  GitHubProfileAnalysisSchema,
  ResumeAnalysisSchema,
} from "../schemas/domain";
import { DeepAiPrescriptionSchema, type DeepAiPrescription } from "../schemas/prescription";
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
import { computeSkillGapAnalysis } from "../utils/skillGap";
import { apiClient } from "./apiClient";
import type {
  IAuthService,
  ICareerService,
  IDevProfileService,
  INotificationsService,
  IOpportunitiesService,
  IPrescriptionService,
  IResumeService,
  IRoadmapService,
  ISkillGapService,
  IStudentProfileService,
} from "./interfaces";
import { buildRoadmapFromSkillGaps } from "./roadmapGenerator";

import { isSupabaseConfigured } from "../lib/supabase";
import { forgotPassword, loginUser, logoutUser, signUpUser } from "./supabaseService";

// In-memory store for simulated profile state during the browser session
const simulatedProfileStore = new Map<string, StudentProfile>();

export const authService: IAuthService = {
  async loginWithEmail(email: string, password: string): Promise<Result<User>> {
    const normalized = email.trim().toLowerCase();
    const matchedBundle = Object.values(DEMO_PERSONAS).find(
      (b) => b.user.email.toLowerCase() === normalized
    );
    if (matchedBundle) {
      return { ok: true, value: matchedBundle.user };
    }

    if (isSupabaseConfigured()) {
      const sbRes = await loginUser({ email: normalized, password });
      if (!sbRes.ok) return sbRes;
      return {
        ok: true,
        value: {
          id: sbRes.value.userId,
          email: sbRes.value.email,
          fullName: sbRes.value.fullName,
          role: normalized.includes("mentor")
            ? "mentor"
            : normalized.includes("admin")
              ? "admin"
              : "student",
          emailVerified: sbRes.value.emailVerified,
          personaTag: "cs_student",
          createdAt: new Date().toISOString(),
        },
      };
    }

    return {
      ok: true,
      value: {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        email: normalized,
        fullName: normalized.split("@")[0]?.replace(/[._-]/g, " ") || "Student User",
        role: normalized.includes("mentor") ? "mentor" : normalized.includes("admin") ? "admin" : "student",
        emailVerified: true,
        personaTag: "cs_student",
        createdAt: new Date().toISOString(),
      },
    };
  },

  async signUpWithEmail(
    email: string,
    password: string,
    fullName?: string
  ): Promise<Result<User & { requiresEmailConfirmation?: boolean }>> {
    const normalized = email.trim().toLowerCase();

    if (isSupabaseConfigured()) {
      const sbRes = await signUpUser({ email: normalized, password, fullName });
      if (!sbRes.ok) return sbRes;
      return {
        ok: true,
        value: {
          id: sbRes.value.userId,
          email: sbRes.value.email,
          fullName: sbRes.value.fullName,
          role: "student",
          emailVerified: sbRes.value.emailVerified,
          personaTag: "cs_student",
          createdAt: new Date().toISOString(),
          requiresEmailConfirmation: sbRes.value.requiresEmailConfirmation,
        },
      };
    }

    return {
      ok: true,
      value: {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        email: normalized,
        fullName: fullName || normalized.split("@")[0]?.replace(/[._-]/g, " ") || "Student User",
        role: "student",
        emailVerified: false,
        personaTag: "cs_student",
        createdAt: new Date().toISOString(),
      },
    };
  },

  async loginWithDemoPersona(personaKey: string): Promise<Result<User>> {
    const bundle = DEMO_PERSONAS[personaKey] ?? DEMO_PERSONAS.aarav;
    if (!bundle) {
      return {
        ok: false,
        error: { code: "PERSONA_NOT_FOUND", message: "Demo persona not found." },
      };
    }
    return { ok: true, value: bundle.user };
  },

  async requestPasswordReset(email: string): Promise<Result<{ sent: boolean }>> {
    if (isSupabaseConfigured()) {
      return forgotPassword(email);
    }
    return { ok: true, value: { sent: true } };
  },

  async verifyEmail(_token: string): Promise<Result<{ verified: boolean }>> {
    return { ok: true, value: { verified: true } };
  },

  async logout(): Promise<Result<{ loggedOut: boolean }>> {
    return logoutUser();
  },
};

export const studentProfileService: IStudentProfileService = {
  async getProfile(userId: string): Promise<Result<StudentProfile>> {
    const cached = simulatedProfileStore.get(userId);
    if (cached) return { ok: true, value: cached };

    const personaMatch = Object.values(DEMO_PERSONAS).find((p) => p.user.id === userId);
    if (personaMatch) {
      simulatedProfileStore.set(userId, personaMatch.profile);
      return { ok: true, value: personaMatch.profile };
    }

    const fallback: StudentProfile = {
      userId,
      headline: "Aspiring Engineer building career readiness",
      targetCareerId: "fullstack-web-dev",
      educationSummary: "Undergraduate / Self-Paced",
      graduationYear: 2027,
      weeklyHoursAvailable: 12,
      preferredLanguage: "en",
      skills: [],
      consent: {
        dpdpAccepted: true,
        aiResumeProcessingAccepted: false,
        analyticsAccepted: false,
        recordedAt: new Date().toISOString(),
        policyVersion: "dpdp-2026.1",
      },
      source: "simulated",
    };
    simulatedProfileStore.set(userId, fallback);
    return { ok: true, value: fallback };
  },

  async updateProfile(profile: StudentProfile): Promise<Result<StudentProfile>> {
    simulatedProfileStore.set(profile.userId, profile);
    return { ok: true, value: profile };
  },

  async exportUserData(userId: string): Promise<Result<string>> {
    const profileRes = await this.getProfile(userId);
    const payload = {
      exportedAt: new Date().toISOString(),
      complianceFramework: "India DPDP Act 2023 / GDPR Portability",
      profile: profileRes.ok ? profileRes.value : null,
      note: "Export generated from active session state.",
    };
    return { ok: true, value: JSON.stringify(payload, null, 2) };
  },

  async deleteAccount(userId: string): Promise<Result<{ deleted: boolean }>> {
    simulatedProfileStore.delete(userId);
    return { ok: true, value: { deleted: true } };
  },
};

export const careerService: ICareerService = {
  async listCareers(): Promise<Result<Career[]>> {
    return { ok: true, value: SEED_CAREERS };
  },
  async listSkills(): Promise<Result<Skill[]>> {
    return { ok: true, value: SKILL_TAXONOMY };
  },
};

export const skillGapService: ISkillGapService = {
  analyze(profile: StudentProfile, career: Career): Result<SkillGapResult> {
    return { ok: true, value: computeSkillGapAnalysis(profile.skills, career) };
  },

  async askCareerAssistant(params): Promise<
    Result<{ answer: string; promptVersion: string; disclaimer: string; source: "real" | "simulated" }>
  > {
    const responseSchema = createApiResponseSchema(
      z.object({
        answer: z.string(),
        promptVersion: z.string(),
        disclaimer: z.string(),
        source: z.enum(["real", "simulated"]),
      })
    );
    const res = await apiClient.request<{
      data: { answer: string; promptVersion: string; disclaimer: string; source: "real" | "simulated" };
    }>("/api/v1/career-assistant", {
      method: "POST",
      body: JSON.stringify(params),
      schema: responseSchema,
    });
    if (!res.ok) return res;
    return { ok: true, value: res.value.data };
  },
};

export const resumeService: IResumeService = {
  async analyzeResume(params): Promise<Result<ResumeAnalysis>> {
    const schema = createApiResponseSchema(ResumeAnalysisSchema);
    const res = await apiClient.request<{ data: ResumeAnalysis }>("/api/v1/resume/analyze", {
      method: "POST",
      body: JSON.stringify(params),
      schema,
      timeoutMs: 30_000,
    });
    if (!res.ok) return res;
    return { ok: true, value: res.value.data };
  },
};

export const devProfileService: IDevProfileService = {
  async analyzeGitHub(username: string): Promise<Result<GitHubProfileAnalysis>> {
    const schema = createApiResponseSchema(GitHubProfileAnalysisSchema);
    const res = await apiClient.request<{ data: GitHubProfileAnalysis }>(
      `/api/v1/github/profile/${encodeURIComponent(username.trim())}`,
      {
        method: "GET",
        schema,
      }
    );
    if (!res.ok) return res;
    return { ok: true, value: res.value.data };
  },

  async saveCodingStats(stats: CodingPlatformStats): Promise<Result<CodingPlatformStats>> {
    return { ok: true, value: stats };
  },
};

export const opportunitiesService: IOpportunitiesService = {
  async searchOpportunities({ query, workMode, opportunityType, page, pageSize }): Promise<
    Result<PaginatedResponse<Opportunity>>
  > {
    const q = query.trim().toLowerCase();
    const filtered = SEED_OPPORTUNITIES.filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      const matchesMode = workMode === "all" || item.workMode === workMode;
      const matchesType = opportunityType === "all" || item.opportunityType === opportunityType;
      return matchesQuery && matchesMode && matchesType;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      ok: true,
      value: {
        items: filtered.slice(start, start + pageSize),
        total,
        page: safePage,
        pageSize,
        totalPages,
        source: "simulated",
      },
    };
  },
};

export const roadmapService: IRoadmapService = {
  async generateRoadmap(
    analysis: SkillGapResult,
    existingStatuses: Record<string, RoadmapStepStatus> = {}
  ): Promise<Result<Roadmap>> {
    return {
      ok: true,
      value: buildRoadmapFromSkillGaps(analysis, existingStatuses),
    };
  },
};

export const notificationsService: INotificationsService = {
  async listNotifications(): Promise<Result<Notification[]>> {
    return { ok: true, value: SEED_NOTIFICATIONS };
  },
};

export const prescriptionService: IPrescriptionService = {
  async generateDeepPrescription(params): Promise<Result<DeepAiPrescription>> {
    const schema = createApiResponseSchema(DeepAiPrescriptionSchema);
    const res = await apiClient.request<{ data: DeepAiPrescription }>(
      "/api/v1/prescription/generate",
      {
        method: "POST",
        body: JSON.stringify(params),
        schema,
        timeoutMs: 30_000,
      }
    );
    if (!res.ok) return res;
    return { ok: true, value: res.value.data };
  },
};

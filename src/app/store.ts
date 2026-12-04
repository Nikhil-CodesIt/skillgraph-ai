import { create } from "zustand";
import { defaultFeatureFlags, type FeatureFlags } from "../config/featureFlags";
import type {
  CodingPlatformStats,
  GitHubProfileAnalysis,
  Notification,
  ResumeAnalysis,
  RoadmapStepStatus,
  User,
} from "../types/domain";
import type { SupportedLocale } from "../utils/i18n";
import type { UploadedCertificate } from "../utils/prescriptionEngine";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "info" | "success" | "warning" | "error";
}

interface AppStoreState {
  // Session held strictly in memory (never localStorage)
  currentUser: User | null;
  onboardingComplete: boolean;
  theme: "light" | "dark";
  locale: SupportedLocale;
  cookieBannerDismissed: boolean;
  featureFlags: FeatureFlags;

  // Client workspace state
  roadmapStatuses: Record<string, RoadmapStepStatus>;
  notifications: Notification[];
  latestResumeAnalysis: ResumeAnalysis | null;
  latestGitHubAnalysis: GitHubProfileAnalysis | null;
  codingStats: CodingPlatformStats[];
  solvedProblemIds: string[];
  completedProjectIds: string[];
  uploadedCertificates: UploadedCertificate[];
  toasts: ToastItem[];

  // Actions
  setUser: (user: User | null) => void;
  setOnboardingComplete: (done: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  setLocale: (locale: SupportedLocale) => void;
  dismissCookieBanner: () => void;
  updateFeatureFlag: <K extends keyof FeatureFlags>(key: K, value: FeatureFlags[K]) => void;
  setRoadmapStepStatus: (stepId: string, status: RoadmapStepStatus) => void;
  setNotifications: (items: Notification[]) => void;
  markNotificationRead: (id: string) => void;
  setLatestResumeAnalysis: (analysis: ResumeAnalysis | null) => void;
  setLatestGitHubAnalysis: (analysis: GitHubProfileAnalysis | null) => void;
  upsertCodingStats: (stats: CodingPlatformStats) => void;
  setCodingStats: (stats: CodingPlatformStats[]) => void;
  toggleSolvedProblem: (problemId: string) => void;
  toggleCompletedProject: (projectId: string) => void;
  addUploadedCertificate: (cert: Omit<UploadedCertificate, "id" | "uploadedAt">) => void;
  removeUploadedCertificate: (certId: string) => void;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  resetSessionState: () => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  currentUser: null,
  onboardingComplete: false,
  theme: "light",
  locale: "en",
  cookieBannerDismissed: false,
  featureFlags: defaultFeatureFlags,

  roadmapStatuses: {},
  notifications: [],
  latestResumeAnalysis: null,
  latestGitHubAnalysis: null,
  codingStats: [],
  solvedProblemIds: [],
  completedProjectIds: [],
  uploadedCertificates: [],
  toasts: [],

  setUser: (user) => set({ currentUser: user }),
  setOnboardingComplete: (done) => set({ onboardingComplete: done }),

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      return { theme: next };
    }),

  setTheme: (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    set({ theme });
  },

  setLocale: (locale) => set({ locale }),
  dismissCookieBanner: () => set({ cookieBannerDismissed: true }),

  updateFeatureFlag: (key, value) =>
    set((state) => ({
      featureFlags: { ...state.featureFlags, [key]: value },
    })),

  setRoadmapStepStatus: (stepId, status) =>
    set((state) => ({
      roadmapStatuses: { ...state.roadmapStatuses, [stepId]: status },
    })),

  setNotifications: (items) => set({ notifications: items }),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),

  setLatestResumeAnalysis: (analysis) => set({ latestResumeAnalysis: analysis }),
  setLatestGitHubAnalysis: (analysis) => set({ latestGitHubAnalysis: analysis }),

  upsertCodingStats: (stats) =>
    set((state) => {
      const others = state.codingStats.filter((c) => c.platform !== stats.platform);
      return { codingStats: [...others, stats] };
    }),

  setCodingStats: (stats) => set({ codingStats: stats }),

  toggleSolvedProblem: (problemId) =>
    set((state) => {
      const exists = state.solvedProblemIds.includes(problemId);
      return {
        solvedProblemIds: exists
          ? state.solvedProblemIds.filter((id) => id !== problemId)
          : [...state.solvedProblemIds, problemId],
      };
    }),

  toggleCompletedProject: (projectId) =>
    set((state) => {
      const exists = state.completedProjectIds.includes(projectId);
      return {
        completedProjectIds: exists
          ? state.completedProjectIds.filter((id) => id !== projectId)
          : [...state.completedProjectIds, projectId],
      };
    }),

  addUploadedCertificate: (cert) =>
    set((state) => ({
      uploadedCertificates: [
        ...state.uploadedCertificates,
        {
          ...cert,
          id: crypto.randomUUID(),
          uploadedAt: new Date().toISOString(),
        },
      ],
    })),

  removeUploadedCertificate: (certId) =>
    set((state) => ({
      uploadedCertificates: state.uploadedCertificates.filter((c) => c.id !== certId),
    })),

  pushToast: (toast) => {
    const id = crypto.randomUUID();
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4500);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  resetSessionState: () =>
    set({
      currentUser: null,
      onboardingComplete: false,
      roadmapStatuses: {},
      notifications: [],
      latestResumeAnalysis: null,
      latestGitHubAnalysis: null,
      codingStats: [],
      solvedProblemIds: [],
      completedProjectIds: [],
      uploadedCertificates: [],
    }),
}));

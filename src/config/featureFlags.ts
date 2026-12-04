export interface FeatureFlags {
  useSimulatedAuth: boolean;
  useSimulatedCareers: boolean;
  useSimulatedOpportunities: boolean;
  useSimulatedCodingStats: boolean;
  enableHindiLocale: boolean;
  enableRealGeminiResume: boolean;
  enableRealGitHubProxy: boolean;
}

export const defaultFeatureFlags: FeatureFlags = {
  useSimulatedAuth: true,
  useSimulatedCareers: true,
  useSimulatedOpportunities: true,
  useSimulatedCodingStats: true,
  enableHindiLocale: true,
  enableRealGeminiResume: true,
  enableRealGitHubProxy: true,
};

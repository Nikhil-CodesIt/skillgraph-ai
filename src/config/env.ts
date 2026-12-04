export const envConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  useSimulatedByDefault: import.meta.env.VITE_USE_SIMULATED_BACKEND !== "false",
  appEnv: import.meta.env.MODE || "development",
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL || "").trim(),
  supabasePublishableKey: (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "").trim(),
} as const;

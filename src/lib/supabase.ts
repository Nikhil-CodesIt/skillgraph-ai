import { createClient, type SupabaseClient, type SupportedStorage } from "@supabase/supabase-js";
import { envConfig } from "../config/env";

/**
 * Custom error class thrown when Supabase client initialization fails
 * due to missing or malformed environment variables.
 */
export class SupabaseConfigError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "SupabaseConfigError";
    this.code = code;
  }
}

export interface SupabaseConnectionStatus {
  configured: boolean;
  urlConfigured: boolean;
  publishableKeyConfigured: boolean;
  connected: boolean;
  projectUrl: string | null;
  latencyMs: number | null;
  authHealthy: boolean;
  authStatus: "Working" | "Failed" | "Not Tested";
  restReachable: boolean;
  databaseAccess: boolean;
  databaseError?: string;
  schemaReady: boolean;
  statusMessage: string;
  checkedAt: string;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * In-memory session storage adapter.
 * Keeps Supabase authentication tokens in volatile JavaScript memory
 * rather than localStorage or sessionStorage, matching SkillGraph AI's session policy.
 */
const memorySessionStore = new Map<string, string>();
const inMemoryStorage: SupportedStorage = {
  getItem: (key) => memorySessionStore.get(key) ?? null,
  setItem: (key, value) => {
    memorySessionStore.set(key, value);
  },
  removeItem: (key) => {
    memorySessionStore.delete(key);
  },
};

/**
 * Validates that the configured Supabase project URL uses HTTPS and has a valid host.
 */
function isValidSupabaseUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

/**
 * Returns true when both VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
 * are present and structurally valid.
 */
export function isSupabaseConfigured(): boolean {
  return (
    isValidSupabaseUrl(envConfig.supabaseUrl) &&
    envConfig.supabasePublishableKey.length >= 16
  );
}

let cachedClient: SupabaseClient | null = null;

/**
 * Initializes and returns the singleton Supabase JS client.
 * Reads credentials strictly from Vite environment variables (never hardcoded).
 */
export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  if (!isValidSupabaseUrl(envConfig.supabaseUrl)) {
    throw new SupabaseConfigError(
      "SUPABASE_URL_MISSING",
      "VITE_SUPABASE_URL is missing or invalid. Configure it in your environment variables."
    );
  }

  if (!envConfig.supabasePublishableKey) {
    throw new SupabaseConfigError(
      "SUPABASE_KEY_MISSING",
      "VITE_SUPABASE_PUBLISHABLE_KEY is missing. Configure it in your environment variables."
    );
  }

  cachedClient = createClient(envConfig.supabaseUrl, envConfig.supabasePublishableKey, {
    auth: {
      storage: inMemoryStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        "x-client-info": "skillgraph-ai-web",
      },
    },
  });

  return cachedClient;
}

/**
 * Nullable convenience client export for components/services that guard with isSupabaseConfigured().
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? getSupabaseClient()
  : null;

/**
 * Verifies live network, Auth, PostgREST, and schema status against Supabase.
 * Distinguishes between connection failures vs un-migrated tables (PGRST205).
 */
export async function testSupabaseConnection(
  timeoutMs = 8000
): Promise<SupabaseConnectionStatus> {
  const checkedAt = new Date().toISOString();
  const urlConfigured = isValidSupabaseUrl(envConfig.supabaseUrl);
  const publishableKeyConfigured = envConfig.supabasePublishableKey.length >= 16;

  if (!urlConfigured || !publishableKeyConfigured) {
    return {
      configured: false,
      urlConfigured,
      publishableKeyConfigured,
      connected: false,
      projectUrl: envConfig.supabaseUrl || null,
      latencyMs: null,
      authHealthy: false,
      authStatus: "Not Tested",
      restReachable: false,
      databaseAccess: false,
      databaseError: "Supabase URL or publishable key is missing.",
      schemaReady: false,
      statusMessage: "Supabase environment variables are missing.",
      checkedAt,
      error: {
        code: "SUPABASE_NOT_CONFIGURED",
        message:
          "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment variables.",
      },
    };
  }

  const start = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const client = getSupabaseClient();
    const baseUrl = envConfig.supabaseUrl.replace(/\/+$/, "");

    // Run Auth health check, PostgREST safe read-only table probe, and current session read in parallel
    const [authHealthRes, restProbeResult, sessionResult] = await Promise.all([
      fetch(`${baseUrl}/auth/v1/health`, {
        method: "GET",
        headers: {
          apikey: envConfig.supabasePublishableKey,
        },
        signal: controller.signal,
      }),
      client.from("student_profiles").select("id").limit(1),
      client.auth.getSession(),
    ]);

    const latencyMs = Math.round(performance.now() - start);
    const authHealthy = authHealthRes.ok && !sessionResult.error;
    const authStatus: SupabaseConnectionStatus["authStatus"] = authHealthy ? "Working" : "Failed";
    const restErrorCode = restProbeResult.error?.code;

    // PGRST205 / 42P01 means PostgREST responded cleanly but schema.sql hasn't been executed yet.
    const schemaReady = !restProbeResult.error;
    const restReachable =
      schemaReady ||
      restErrorCode === "PGRST205" ||
      restErrorCode === "42P01" ||
      restErrorCode === "42501";
    const databaseAccess = schemaReady;
    const databaseError = restProbeResult.error
      ? `${restProbeResult.error.code ? `${restProbeResult.error.code}: ` : ""}${restProbeResult.error.message}`
      : undefined;

    if (sessionResult.error) {
      return {
        configured: true,
        urlConfigured,
        publishableKeyConfigured,
        connected: false,
        projectUrl: baseUrl,
        latencyMs,
        authHealthy: false,
        authStatus: "Failed",
        restReachable,
        databaseAccess,
        databaseError,
        schemaReady,
        statusMessage: `Supabase session check failed: ${sessionResult.error.message}`,
        checkedAt,
        error: {
          code: "SUPABASE_AUTH_ERROR",
          message: sessionResult.error.message,
        },
      };
    }

    if (!authHealthy && !restReachable) {
      const errorMessage =
        restProbeResult.error?.message ||
        `Supabase health check returned Auth HTTP ${authHealthRes.status}.`;
      return {
        configured: true,
        urlConfigured,
        publishableKeyConfigured,
        connected: false,
        projectUrl: baseUrl,
        latencyMs,
        authHealthy: false,
        authStatus: "Failed",
        restReachable: false,
        databaseAccess: false,
        databaseError: errorMessage,
        schemaReady: false,
        statusMessage: `Supabase connection failed: ${errorMessage}`,
        checkedAt,
        error: {
          code: "SUPABASE_UNREACHABLE",
          message: errorMessage,
        },
      };
    }

    const statusMessage = schemaReady
      ? `Connected to Supabase Auth, PostgREST, and application tables (${latencyMs}ms).`
      : `Connected to Supabase Auth & PostgREST (${latencyMs}ms). Database query failed because tables are not created yet—run supabase/schema.sql in your Supabase SQL Editor.`;

    return {
      configured: true,
      urlConfigured,
      publishableKeyConfigured,
      connected: true,
      projectUrl: baseUrl,
      latencyMs,
      authHealthy,
      authStatus,
      restReachable,
      databaseAccess,
      databaseError,
      schemaReady,
      statusMessage,
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    const isAbort = err instanceof Error && err.name === "AbortError";
    const errorMessage = isAbort
      ? `Supabase connection timed out after ${timeoutMs}ms.`
      : err instanceof Error
        ? err.message
        : "Unexpected error connecting to Supabase.";

    return {
      configured: true,
      urlConfigured,
      publishableKeyConfigured,
      connected: false,
      projectUrl: envConfig.supabaseUrl,
      latencyMs,
      authHealthy: false,
      authStatus: "Failed",
      restReachable: false,
      databaseAccess: false,
      databaseError: errorMessage,
      schemaReady: false,
      statusMessage: errorMessage,
      checkedAt,
      error: {
        code: isAbort ? "SUPABASE_TIMEOUT" : "SUPABASE_CONNECTION_FAILED",
        message: errorMessage,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export function resetSupabaseClientForTests(): void {
  cachedClient = null;
  memorySessionStore.clear();
}

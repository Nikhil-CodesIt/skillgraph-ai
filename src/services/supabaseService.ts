import { z } from "zod";
import {
  getSupabaseClient,
  isSupabaseConfigured,
  SupabaseConfigError,
  testSupabaseConnection,
  type SupabaseConnectionStatus,
} from "../lib/supabase";
import type { Result } from "../types/domain";

/**
 * Input validation schemas.
 * Enforces strict SQL identifier rules on table/column names and validates auth inputs
 * before sending any requests to Supabase.
 */
const SafeTableNameSchema = z
  .string()
  .trim()
  .regex(
    /^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/,
    "Table name must be a valid SQL identifier (letters, digits, underscores)."
  );

const SignUpInputSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  fullName: z.string().trim().min(2).max(120).optional(),
});

const LoginInputSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  redirectTo: z
    .string()
    .url()
    .refine((val) => val.startsWith("https://") || val.startsWith("http://"), {
      message: "Redirect URL must use http or https.",
    })
    .optional(),
});

export interface FetchTableOptions {
  columns?: string;
  filters?: Record<string, string | number | boolean>;
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
}

export interface SupabaseAuthPayload {
  userId: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  requiresEmailConfirmation: boolean;
}

/**
 * Normalizes SDK, configuration, and network errors into a consistent Result error object
 * so UI components never receive raw stack traces or unhandled rejections.
 */
function normalizeSupabaseError(err: unknown, fallbackCode = "SUPABASE_ERROR"): Result<never> {
  if (err instanceof SupabaseConfigError) {
    return {
      ok: false,
      error: {
        code: err.code,
        message: err.message,
      },
    };
  }
  if (err && typeof err === "object" && "message" in err) {
    const typed = err as { code?: string; message?: string; status?: number };
    return {
      ok: false,
      error: {
        code: typed.code || fallbackCode,
        message: typed.message || "Supabase operation failed.",
        status: typed.status,
      },
    };
  }
  return {
    ok: false,
    error: {
      code: fallbackCode,
      message: "Unexpected error during Supabase operation.",
    },
  };
}

// ============================================================================
// Authentication Operations (Sign Up, Login, Logout, Forgot Password)
// ============================================================================

/**
 * 1. User Sign Up
 * Registers a new user in Supabase Auth and optionally stores their full name in user_metadata.
 */
export async function signUpUser(input: {
  email: string;
  password: string;
  fullName?: string;
}): Promise<Result<SupabaseAuthPayload>> {
  const parsed = SignUpInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Invalid sign-up details.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: parsed.data.fullName
        ? { data: { full_name: parsed.data.fullName } }
        : undefined,
    });

    if (error) return normalizeSupabaseError(error, "SUPABASE_SIGNUP_ERROR");
    if (!data.user) {
      return {
        ok: false,
        error: {
          code: "SUPABASE_SIGNUP_EMPTY",
          message: "Sign-up did not return a user record.",
        },
      };
    }

    const email = data.user.email ?? parsed.data.email;
    const metaName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : parsed.data.fullName;

    return {
      ok: true,
      value: {
        userId: data.user.id,
        email,
        fullName: metaName || email.split("@")[0] || "Student User",
        emailVerified: Boolean(data.user.email_confirmed_at),
        requiresEmailConfirmation: !data.session,
      },
    };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_SIGNUP_FAILED");
  }
}

/**
 * 2. User Login
 * Authenticates an existing user with email and password via Supabase Auth.
 */
export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<Result<SupabaseAuthPayload>> {
  const parsed = LoginInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Invalid login credentials.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) return normalizeSupabaseError(error, "SUPABASE_LOGIN_ERROR");
    if (!data.user) {
      return {
        ok: false,
        error: {
          code: "SUPABASE_LOGIN_EMPTY",
          message: "Login succeeded without an active user profile.",
        },
      };
    }

    const email = data.user.email ?? parsed.data.email;
    const metaName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : undefined;

    return {
      ok: true,
      value: {
        userId: data.user.id,
        email,
        fullName: metaName || email.split("@")[0] || "Student User",
        emailVerified: Boolean(data.user.email_confirmed_at),
        requiresEmailConfirmation: false,
      },
    };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_LOGIN_FAILED");
  }
}

/**
 * 3. User Logout
 * Ends the active Supabase session and clears in-memory auth tokens.
 */
export async function logoutUser(): Promise<Result<{ loggedOut: boolean }>> {
  if (!isSupabaseConfigured()) {
    return { ok: true, value: { loggedOut: true } };
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) return normalizeSupabaseError(error, "SUPABASE_LOGOUT_ERROR");
    return { ok: true, value: { loggedOut: true } };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_LOGOUT_FAILED");
  }
}

/**
 * 4. Forgot Password
 * Sends a time-limited password recovery email through Supabase Auth.
 */
export async function forgotPassword(
  email: string,
  redirectTo?: string
): Promise<Result<{ sent: boolean }>> {
  const parsed = ForgotPasswordSchema.safeParse({ email, redirectTo });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Invalid email address for password reset.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      parsed.data.redirectTo ? { redirectTo: parsed.data.redirectTo } : undefined
    );
    if (error) return normalizeSupabaseError(error, "SUPABASE_RESET_ERROR");
    return { ok: true, value: { sent: true } };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_RESET_FAILED");
  }
}

// ============================================================================
// Parameterized Table CRUD Operations (Read, Create, Update, Delete)
// ============================================================================

/**
 * 5. Read — Fetch Data from a Table
 * Uses PostgREST parameterized equality filters, validated column ordering, and row limits.
 */
export async function fetchTableData<T extends Record<string, unknown>>(
  table: string,
  options: FetchTableOptions = {}
): Promise<Result<T[]>> {
  const tableCheck = SafeTableNameSchema.safeParse(table);
  if (!tableCheck.success) {
    return {
      ok: false,
      error: {
        code: "INVALID_TABLE_NAME",
        message: tableCheck.error.issues[0]?.message || "Invalid table name.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const columns = options.columns?.trim() || "*";
    let query = supabase.from(tableCheck.data).select(columns);

    if (options.filters) {
      for (const [col, val] of Object.entries(options.filters)) {
        if (SafeTableNameSchema.safeParse(col).success) {
          query = query.eq(col, val);
        }
      }
    }

    if (options.orderBy && SafeTableNameSchema.safeParse(options.orderBy.column).success) {
      query = query.order(options.orderBy.column, {
        ascending: options.orderBy.ascending ?? false,
      });
    }

    if (typeof options.limit === "number" && options.limit > 0) {
      query = query.limit(Math.min(options.limit, 500));
    }

    const { data, error } = await query;
    if (error) return normalizeSupabaseError(error, "SUPABASE_FETCH_ERROR");

    return { ok: true, value: (data ?? []) as unknown as T[] };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_FETCH_FAILED");
  }
}

/**
 * 6. Create — Insert Data into a Table
 * Inserts one or more typed records and returns the inserted rows.
 */
export async function insertTableData<T extends Record<string, unknown>>(
  table: string,
  payload: Record<string, unknown> | Array<Record<string, unknown>>
): Promise<Result<T[]>> {
  const tableCheck = SafeTableNameSchema.safeParse(table);
  if (!tableCheck.success) {
    return {
      ok: false,
      error: {
        code: "INVALID_TABLE_NAME",
        message: tableCheck.error.issues[0]?.message || "Invalid table name.",
      },
    };
  }

  const rows = Array.isArray(payload) ? payload : [payload];
  if (rows.length === 0 || rows.some((r) => !r || Object.keys(r).length === 0)) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Insert payload cannot be empty.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(tableCheck.data)
      .insert(payload)
      .select();

    if (error) return normalizeSupabaseError(error, "SUPABASE_INSERT_ERROR");
    return { ok: true, value: (data ?? []) as unknown as T[] };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_INSERT_FAILED");
  }
}

/**
 * 7. Update — Update Data in a Table
 * Requires non-empty match criteria to protect against accidental bulk updates.
 */
export async function updateTableData<T extends Record<string, unknown>>(
  table: string,
  match: Record<string, string | number | boolean>,
  updates: Record<string, unknown>
): Promise<Result<T[]>> {
  const tableCheck = SafeTableNameSchema.safeParse(table);
  if (!tableCheck.success) {
    return {
      ok: false,
      error: {
        code: "INVALID_TABLE_NAME",
        message: tableCheck.error.issues[0]?.message || "Invalid table name.",
      },
    };
  }

  if (!match || Object.keys(match).length === 0) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Update requires at least one match condition to prevent accidental full-table updates.",
      },
    };
  }

  if (!updates || Object.keys(updates).length === 0) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Update payload cannot be empty.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(tableCheck.data)
      .update(updates)
      .match(match)
      .select();

    if (error) return normalizeSupabaseError(error, "SUPABASE_UPDATE_ERROR");
    return { ok: true, value: (data ?? []) as unknown as T[] };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_UPDATE_FAILED");
  }
}

/**
 * 8. Delete — Delete Data from a Table
 * Requires non-empty match criteria to protect against accidental full-table deletion.
 */
export async function deleteTableData(
  table: string,
  match: Record<string, string | number | boolean>
): Promise<Result<{ deletedCount: number }>> {
  const tableCheck = SafeTableNameSchema.safeParse(table);
  if (!tableCheck.success) {
    return {
      ok: false,
      error: {
        code: "INVALID_TABLE_NAME",
        message: tableCheck.error.issues[0]?.message || "Invalid table name.",
      },
    };
  }

  if (!match || Object.keys(match).length === 0) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Delete requires at least one match condition to prevent accidental full-table deletion.",
      },
    };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from(tableCheck.data)
      .delete()
      .match(match)
      .select();

    if (error) return normalizeSupabaseError(error, "SUPABASE_DELETE_ERROR");
    return { ok: true, value: { deletedCount: Array.isArray(data) ? data.length : 0 } };
  } catch (err) {
    return normalizeSupabaseError(err, "SUPABASE_DELETE_FAILED");
  }
}

/**
 * Runs a live connection check against Supabase Auth and PostgREST.
 */
export async function checkSupabaseConnection(): Promise<SupabaseConnectionStatus> {
  return testSupabaseConnection();
}

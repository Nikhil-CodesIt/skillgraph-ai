import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteTableData,
  fetchTableData,
  forgotPassword,
  insertTableData,
  loginUser,
  logoutUser,
  signUpUser,
  updateTableData,
} from "../services/supabaseService";
import * as supabaseLib from "../lib/supabase";

describe("Supabase Client & Service Operations", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("blocks invalid SQL table identifiers and empty match filters on update/delete", async () => {
    const badFetch = await fetchTableData("student_profiles; DROP TABLE users;--");
    expect(badFetch.ok).toBe(false);
    if (!badFetch.ok) {
      expect(badFetch.error.code).toBe("INVALID_TABLE_NAME");
    }

    const emptyUpdate = await updateTableData("student_profiles", {}, { headline: "Updated" });
    expect(emptyUpdate.ok).toBe(false);
    if (!emptyUpdate.ok) {
      expect(emptyUpdate.error.code).toBe("VALIDATION_ERROR");
    }

    const emptyDelete = await deleteTableData("student_profiles", {});
    expect(emptyDelete.ok).toBe(false);
    if (!emptyDelete.ok) {
      expect(emptyDelete.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("handles signUpUser, loginUser, forgotPassword, and logoutUser cleanly via mocked Supabase Auth", async () => {
    const mockClient = {
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: {
            user: {
              id: "uid-123",
              email: "student@example.com",
              email_confirmed_at: null,
              user_metadata: { full_name: "Student Tester" },
            },
            session: null,
          },
          error: null,
        }),
        signInWithPassword: vi.fn().mockResolvedValue({
          data: {
            user: {
              id: "uid-123",
              email: "student@example.com",
              email_confirmed_at: "2026-12-01T00:00:00Z",
              user_metadata: { full_name: "Student Tester" },
            },
            session: { access_token: "token" },
          },
          error: null,
        }),
        resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
    };

    vi.spyOn(supabaseLib, "getSupabaseClient").mockReturnValue(mockClient as never);
    vi.spyOn(supabaseLib, "isSupabaseConfigured").mockReturnValue(true);

    const signUpRes = await signUpUser({
      email: "student@example.com",
      password: "Password123!",
      fullName: "Student Tester",
    });
    expect(signUpRes.ok).toBe(true);
    if (signUpRes.ok) {
      expect(signUpRes.value.userId).toBe("uid-123");
      expect(signUpRes.value.requiresEmailConfirmation).toBe(true);
    }

    const loginRes = await loginUser({
      email: "student@example.com",
      password: "Password123!",
    });
    expect(loginRes.ok).toBe(true);
    if (loginRes.ok) {
      expect(loginRes.value.emailVerified).toBe(true);
    }

    const badReset = await forgotPassword("not-an-email");
    expect(badReset.ok).toBe(false);

    const resetRes = await forgotPassword("student@example.com");
    expect(resetRes.ok).toBe(true);

    const logoutRes = await logoutUser();
    expect(logoutRes.ok).toBe(true);
  });

  it("handles fetchTableData, insertTableData, updateTableData, deleteTableData and upstream errors", async () => {
    const selectMock = vi.fn().mockResolvedValue({
      data: [{ id: "row-1", headline: "Backend Engineer" }],
      error: null,
    });
    const limitMock = vi.fn().mockReturnValue({ data: [{ id: "row-1" }], error: null });
    const orderMock = vi.fn().mockReturnValue({ limit: limitMock });
    const eqMock = vi.fn().mockReturnValue({ order: orderMock });

    const matchUpdateMock = vi.fn().mockReturnValue({ select: selectMock });
    const matchDeleteMock = vi.fn().mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: [{ id: "row-1" }], error: null }),
    });

    const mockClient = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({ eq: eqMock }),
        insert: vi.fn().mockReturnValue({ select: selectMock }),
        update: vi.fn().mockReturnValue({ match: matchUpdateMock }),
        delete: vi.fn().mockReturnValue({ match: matchDeleteMock }),
      }),
    };

    vi.spyOn(supabaseLib, "getSupabaseClient").mockReturnValue(mockClient as never);

    const fetchRes = await fetchTableData("student_profiles", {
      filters: { user_id: "uid-123" },
      orderBy: { column: "created_at", ascending: false },
      limit: 10,
    });
    expect(fetchRes.ok).toBe(true);

    const insertRes = await insertTableData("student_profiles", {
      user_id: "uid-123",
      headline: "Backend Engineer",
    });
    expect(insertRes.ok).toBe(true);

    const updateRes = await updateTableData(
      "student_profiles",
      { id: "row-1" },
      { headline: "Senior Backend Engineer" }
    );
    expect(updateRes.ok).toBe(true);

    const deleteRes = await deleteTableData("student_profiles", { id: "row-1" });
    expect(deleteRes.ok).toBe(true);
    if (deleteRes.ok) {
      expect(deleteRes.value.deletedCount).toBe(1);
    }

    // Error handling when client throws a configuration/network error
    vi.spyOn(supabaseLib, "getSupabaseClient").mockImplementation(() => {
      throw new supabaseLib.SupabaseConfigError("SUPABASE_URL_MISSING", "Missing URL");
    });

    const failedFetch = await fetchTableData("student_profiles");
    expect(failedFetch.ok).toBe(false);
    if (!failedFetch.ok) {
      expect(failedFetch.error.code).toBe("SUPABASE_URL_MISSING");
    }
  });
});

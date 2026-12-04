import { z } from "zod";
import { envConfig } from "../config/env";
import type { ApiError, Result } from "../types/domain";
import { logger } from "../utils/logger";

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  schema?: z.ZodTypeAny;
}

const DEFAULT_TIMEOUT_MS = 20_000;
const DEFAULT_RETRIES = 1;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string = envConfig.apiBaseUrl) {
    this.baseUrl = baseUrl;
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<Result<T, ApiError>> {
    const {
      timeoutMs = DEFAULT_TIMEOUT_MS,
      retries = DEFAULT_RETRIES,
      schema,
      headers,
      ...fetchInit
    } = options;

    const url = path.startsWith("http") || path.startsWith("/api") ? path : `${this.baseUrl}${path}`;
    const requestId = crypto.randomUUID();

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          ...fetchInit,
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            "X-Request-Id": requestId,
            "X-Requested-With": "SkillGraph-SPA",
            ...headers,
          },
        });

        clearTimeout(timeoutHandle);

        const rawText = await response.text();
        let json: unknown = null;
        try {
          json = rawText ? JSON.parse(rawText) : null;
        } catch {
          json = null;
        }

        if (!response.ok) {
          const errPayload =
            json && typeof json === "object" && "error" in json
              ? (json as { error: { code?: string; message?: string; requestId?: string } }).error
              : undefined;

          const normalized: ApiError = {
            code: errPayload?.code || `HTTP_${response.status}`,
            message: errPayload?.message || response.statusText || "Request failed.",
            requestId: errPayload?.requestId || requestId,
            status: response.status,
          };

          // Retry only transient 5xx responses
          if (response.status >= 500 && attempt < retries) {
            await sleep(300 * Math.pow(2, attempt));
            continue;
          }

          return { ok: false, error: normalized };
        }

        if (schema) {
          const validated = schema.safeParse(json);
          if (!validated.success) {
            logger.warn("API response schema validation mismatch", {
              requestId,
              route: url,
              issues: validated.error.issues,
            });
            return {
              ok: false,
              error: {
                code: "SCHEMA_VALIDATION_ERROR",
                message: "Unexpected response shape from server.",
                requestId,
                status: response.status,
              },
            };
          }
          return { ok: true, value: validated.data as T };
        }

        return { ok: true, value: json as T };
      } catch (err) {
        clearTimeout(timeoutHandle);
        const isAbort = err instanceof DOMException && err.name === "AbortError";
        const isLast = attempt === retries;

        if (!isLast) {
          await sleep(300 * Math.pow(2, attempt));
          continue;
        }

        logger.error("Network error in ApiClient", err, { requestId, route: url });
        return {
          ok: false,
          error: {
            code: isAbort ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
            message: isAbort
              ? "The request timed out. Please verify your connection and retry."
              : "Network connection error. Please check if you are online and retry.",
            requestId,
          },
        };
      }
    }

    return {
      ok: false,
      error: {
        code: "UNKNOWN_ERROR",
        message: "Unable to complete request.",
        requestId,
      },
    };
  }
}

export const apiClient = new ApiClient();

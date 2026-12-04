type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  requestId?: string;
  route?: string;
  [key: string]: unknown;
}

class AppLogger {
  private emit(level: LogLevel, message: string, context?: LogContext) {
    // Strip potentially sensitive fields
    const safeContext = context ? { ...context } : undefined;
    if (safeContext && "token" in safeContext) delete safeContext.token;
    if (safeContext && "password" in safeContext) delete safeContext.password;

    if (import.meta.env.MODE === "test") return;

    const payload = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...(safeContext ? { context: safeContext } : {}),
    };

    if (level === "error") {
      console.error("[SkillGraph]", payload);
    } else if (level === "warn") {
      console.warn("[SkillGraph]", payload);
    } else if (import.meta.env.DEV) {
      console.info("[SkillGraph]", payload);
    }
  }

  debug(message: string, context?: LogContext) {
    this.emit("debug", message, context);
  }

  info(message: string, context?: LogContext) {
    this.emit("info", message, context);
  }

  warn(message: string, context?: LogContext) {
    this.emit("warn", message, context);
  }

  error(message: string, error?: unknown, context?: LogContext) {
    this.emit("error", message, {
      ...context,
      errorMessage: error instanceof Error ? error.message : String(error),
    });
  }

  /**
   * Sentry-ready hook for centralized error reporting in production.
   */
  reportException(error: Error, context?: LogContext) {
    this.error("Unhandled application exception", error, context);
  }
}

export const logger = new AppLogger();

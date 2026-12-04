import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { isSupabaseConfigured } from "../lib/supabase";
import { authService } from "../services";

const EmailSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export function VerifyEmailPage() {
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    const res = await authService.verifyEmail("demo-verification-token");
    if (res.ok) setVerified(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--sg-bg)] px-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold text-[var(--sg-text)]">Email Verification</h1>
          <DataSourceTag source="simulated" />
        </div>
        <p className="mt-2 text-sm text-[var(--sg-text-muted)]">
          Confirm your academic or personal email address to enable roadmap milestone digests and data export confirmations.
        </p>

        {verified ? (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Email verified for this session.</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void handleVerify()}
            className="mt-5 w-full rounded-lg bg-[var(--sg-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
          >
            Confirm Verification Token
          </button>
        )}

        <div className="mt-6 text-center text-xs">
          <Link to="/auth" className="font-medium text-[var(--sg-primary)] hover:underline">
            Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [sent, setSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const supabaseReady = isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof EmailSchema>>({
    resolver: zodResolver(EmailSchema),
  });

  const onSubmit = async (values: z.infer<typeof EmailSchema>) => {
    setResetError(null);
    const res = await authService.requestPasswordReset(values.email);
    if (res.ok) {
      setSent(true);
    } else {
      setResetError(res.error.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--sg-bg)] px-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold text-[var(--sg-text)]">Reset Password</h1>
          <DataSourceTag source={supabaseReady ? "real" : "simulated"} />
        </div>
        <p className="mt-2 text-sm text-[var(--sg-text-muted)]">
          {supabaseReady
            ? "Enter your registered email address to receive a time-limited password recovery link via Supabase Auth."
            : "Enter your registered email address to simulate sending a time-limited reset link."}
        </p>

        {resetError ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#E05252]/40 bg-[#E05252]/10 p-3 text-xs font-medium text-[#C23636] dark:text-[#FCA5A5]"
          >
            {resetError}
          </div>
        ) : null}

        {sent ? (
          <div className="mt-5 rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4 text-sm text-[var(--sg-text)]">
            If an account matches that address, reset instructions have been dispatched.
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-[var(--sg-text)]">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                {...register("email")}
                className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 text-sm text-[var(--sg-text)]"
                placeholder="you@example.com"
              />
              {errors.email ? (
                <p role="alert" className="mt-1 text-xs text-[var(--sg-danger)]">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[var(--sg-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--sg-primary-hover)] disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-xs">
          <Link to="/auth" className="font-medium text-[var(--sg-primary)] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

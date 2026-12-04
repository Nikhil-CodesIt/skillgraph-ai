import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ChevronDown, ChevronUp, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAppStore } from "../app/store";
import { AuthHeroVisuals } from "../components/auth/AuthHeroVisuals";
import { authService } from "../services";

const AuthFormSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type AuthFormValues = z.infer<typeof AuthFormSchema>;

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAppStore((s) => s.setUser);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const pushToast = useAppStore((s) => s.pushToast);

  const fromPath = (location.state as { from?: string } | null)?.from || "/app/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(AuthFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: AuthFormValues) => {
    setAuthError(null);
    const res =
      mode === "signup"
        ? await authService.signUpWithEmail(values.email, values.password)
        : await authService.loginWithEmail(values.email, values.password);

    if (!res.ok) {
      setAuthError(res.error.message);
      pushToast({ title: "Authentication error", description: res.error.message, variant: "error" });
      return;
    }

    if (mode === "signup" && "requiresEmailConfirmation" in res.value && res.value.requiresEmailConfirmation) {
      pushToast({
        title: "Account created",
        description: "Check your email inbox to confirm your Supabase account, or sign in with a Demo Profile.",
        variant: "info",
      });
    }

    setUser(res.value);
    if (mode === "signup") {
      setOnboardingComplete(false);
      navigate("/onboarding");
    } else {
      setOnboardingComplete(true);
      navigate(fromPath);
    }
  };

  const handleDemoLogin = async (personaKey: string, providerLabel?: string) => {
    setAuthError(null);
    const res = await authService.loginWithDemoPersona(personaKey);
    if (res.ok) {
      setUser(res.value);
      setOnboardingComplete(true);
      pushToast({
        title: providerLabel
          ? `${providerLabel} session connected`
          : `Signed in as ${res.value.fullName}`,
        description: `Active workspace role: ${res.value.role}`,
        variant: "success",
      });
      navigate(res.value.role === "mentor" ? "/app/mentor" : fromPath);
    } else {
      setAuthError(res.error.message);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F6FA] text-[#17243B] dark:bg-[#0B1426] dark:text-[#F4F6FA]">
      {/* Minimal Header */}
      <header className="border-b border-[#E3E8F0] bg-[#FFFFFF] dark:border-[#203258] dark:bg-[#101D3A]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4 lg:px-10">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#101D3A] dark:text-white whitespace-nowrap shrink-0"
          >
            SkillGraph AI
          </Link>
          <div className="flex items-center gap-6 text-xs font-medium text-[#68758A] dark:text-[#93A2BA]">
            <Link to="/" className="transition-colors hover:text-[#17243B] dark:hover:text-white whitespace-nowrap">
              Back to Home
            </Link>
            <Link to="/privacy" className="hidden sm:inline transition-colors hover:text-[#17243B] dark:hover:text-white whitespace-nowrap">
              DPDP Privacy
            </Link>
          </div>
        </div>
      </header>

      {/* Split-Screen Authentication Experience */}
      <main className="mx-auto grid min-h-[calc(100vh-61px)] max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Section: SkillGraph AI Branding & Skill Comparison Preview */}
        <section
          aria-label="SkillGraph AI platform preview"
          className="border-b border-[#E3E8F0] dark:border-[#203258] lg:col-span-7 lg:border-b-0 lg:border-r"
        >
          <AuthHeroVisuals />
        </section>

        {/* Right Section: Sign In / Create Account Card */}
        <section
          aria-label="Authentication form"
          className="flex flex-col justify-center px-5 py-10 sm:px-8 lg:col-span-5 lg:px-12"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-md rounded-xl border border-[#E3E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#203258] dark:bg-[#101D3A] sm:p-8"
          >
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#101D3A] dark:text-white">
                {mode === "login" ? "Sign in to SkillGraph AI" : "Create your account"}
              </h2>
              <p className="mt-1.5 text-sm text-[#68758A] dark:text-[#93A2BA]">
                {mode === "login"
                  ? "Access your skill gap analysis, AI prescriptions, and roadmap."
                  : "Start with a calibrated career readiness baseline in 3 steps."}
              </p>
            </div>

            {/* Sign In / Create Account Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-5 flex gap-1 rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-1 dark:border-[#203258] dark:bg-[#0B1426]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => {
                  setMode("login");
                  setAuthError(null);
                }}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === "login"
                    ? "bg-[#FFFFFF] text-[#17243B] shadow-xs dark:bg-[#162547] dark:text-white"
                    : "text-[#68758A] hover:text-[#17243B] dark:text-[#93A2BA] dark:hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => {
                  setMode("signup");
                  setAuthError(null);
                }}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === "signup"
                    ? "bg-[#FFFFFF] text-[#17243B] shadow-xs dark:bg-[#162547] dark:text-white"
                    : "text-[#68758A] hover:text-[#17243B] dark:text-[#93A2BA] dark:hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            {authError ? (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#E05252]/40 bg-[#E05252]/10 px-3.5 py-2.5 text-xs font-medium text-[#C23636] dark:text-[#FCA5A5]"
              >
                {authError}
              </div>
            ) : null}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#17243B] dark:text-[#F4F6FA]"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68758A]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="student@college.edu.in"
                    className="w-full rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] py-2.5 pl-9 pr-3 text-sm text-[#17243B] placeholder:text-[#68758A] focus:border-[#3478F6] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#203258] dark:bg-[#0B1426] dark:text-white dark:focus:bg-[#162547]"
                  />
                </div>
                {errors.email ? (
                  <p role="alert" className="mt-1.5 text-xs text-[#E05252]">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#17243B] dark:text-[#F4F6FA]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68758A]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    {...register("password")}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] py-2.5 pl-9 pr-10 text-sm text-[#17243B] placeholder:text-[#68758A] focus:border-[#3478F6] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#203258] dark:bg-[#0B1426] dark:text-white dark:focus:bg-[#162547]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#68758A] hover:text-[#17243B] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p role="alert" className="mt-1.5 text-xs text-[#E05252]">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#68758A] dark:text-[#93A2BA]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E3E8F0] text-[#3478F6]"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  to="/auth/reset-password"
                  className="font-semibold text-[#3478F6] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#3478F6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2564DB] disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? "Authenticating..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-xs text-[#68758A]">
              <div className="h-px flex-1 bg-[#E3E8F0] dark:bg-[#203258]" />
              <span>or</span>
              <div className="h-px flex-1 bg-[#E3E8F0] dark:bg-[#203258]" />
            </div>

            {/* Google Authentication */}
            <button
              type="button"
              onClick={() => void handleDemoLogin("nikhil", "Google")}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#E3E8F0] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#17243B] transition-colors hover:bg-[#F4F6FA] dark:border-[#203258] dark:bg-[#162547] dark:text-white dark:hover:bg-[#1b2e57]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Demo Personas & Verification Utilities */}
            <div className="mt-5 border-t border-[#E3E8F0] pt-4 dark:border-[#203258]">
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setShowDemoAccounts((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-semibold text-[#68758A] hover:text-[#17243B] dark:text-[#93A2BA] dark:hover:text-white"
                >
                  <span>Demo Profiles</span>
                  {showDemoAccounts ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <Link to="/auth/verify-email" className="text-[#68758A] hover:text-[#17243B] dark:text-[#93A2BA] dark:hover:text-white">
                  Verify Email
                </Link>
              </div>

              {showDemoAccounts ? (
                <div className="mt-3 grid grid-cols-1 gap-2">
                  {[
                    { key: "nikhil", title: "Nikhil Thakur", sub: "Backend Engineer · 54% Readiness" },
                    { key: "aarav", title: "Aarav Sharma", sub: "3rd Year CS · Data Track" },
                    { key: "rohan", title: "Rohan Kulkarni", sub: "Career Switcher · Analytics" },
                    { key: "mentor", title: "Prof. Meera Nair", sub: "Mentor · Placement Console" },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => void handleDemoLogin(item.key)}
                      className="flex items-center justify-between rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] px-3 py-2 text-left text-xs transition-colors hover:border-[#3478F6] dark:border-[#203258] dark:bg-[#0B1426]"
                    >
                      <div>
                        <p className="font-semibold text-[#17243B] dark:text-white">{item.title}</p>
                        <p className="text-[11px] text-[#68758A] dark:text-[#93A2BA]">{item.sub}</p>
                      </div>
                      <span className="font-semibold text-[#3478F6]">Sign In</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <p className="mt-4 text-center text-[11px] text-[#68758A] dark:text-[#93A2BA]">
              Session state is held in memory only and cleared on sign-out.
            </p>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

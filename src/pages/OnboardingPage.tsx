import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAppStore } from "../app/store";
import { useCareersQuery, useSkillsQuery, useUpdateProfileMutation } from "../hooks/useActiveWorkspace";
import type { StudentProfile } from "../types/domain";
import { SKILL_LEVEL_LABELS } from "../utils/skillGap";

const OnboardingSchema = z.object({
  headline: z.string().min(5, "Describe your current background in at least 5 characters.").max(140),
  targetCareerId: z.string().min(1, "Select a target career."),
  educationSummary: z.string().min(2, "Enter your degree or background.").max(200),
  graduationYear: z.number().int().min(2015).max(2032),
  weeklyHoursAvailable: z.number().int().min(2).max(60),
  preferredLanguage: z.enum(["en", "hi"]),
  dpdpAccepted: z.boolean().refine((v) => v === true, {
    message: "You must accept the DPDP data processing notice to continue.",
  }),
  aiResumeProcessingAccepted: z.boolean(),
});

type OnboardingFormValues = z.infer<typeof OnboardingSchema>;

export default function OnboardingPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [skillLevels, setSkillLevels] = useState<Record<string, number>>({
    python: 2,
    sql: 1,
    "ts-js": 2,
    react: 1,
  });

  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const setLocale = useAppStore((s) => s.setLocale);
  const pushToast = useAppStore((s) => s.pushToast);

  const careersQuery = useCareersQuery();
  const skillsQuery = useSkillsQuery();
  const updateProfile = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(OnboardingSchema),
    defaultValues: {
      headline: "Final-year student preparing for technical interviews",
      targetCareerId: "fullstack-web-dev",
      educationSummary: "B.Tech Computer Science",
      graduationYear: 2027,
      weeklyHoursAvailable: 14,
      preferredLanguage: "en",
      dpdpAccepted: true,
      aiResumeProcessingAccepted: false,
    },
  });

  const selectedCareerId = watch("targetCareerId");
  const careers = careersQuery.data ?? [];
  const skills = skillsQuery.data ?? [];
  const activeCareer = careers.find((c) => c.id === selectedCareerId);

  const handleNext = async () => {
    if (step === 1) {
      const valid = await trigger(["headline", "targetCareerId", "educationSummary", "graduationYear", "weeklyHoursAvailable"]);
      if (valid) setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const onSubmit = async (values: OnboardingFormValues) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const nextProfile: StudentProfile = {
      userId: currentUser.id,
      headline: values.headline,
      targetCareerId: values.targetCareerId,
      educationSummary: values.educationSummary,
      graduationYear: values.graduationYear,
      weeklyHoursAvailable: values.weeklyHoursAvailable,
      preferredLanguage: values.preferredLanguage,
      skills: Object.entries(skillLevels).map(([skillId, currentLevel]) => ({
        skillId,
        currentLevel,
        updatedAt: now,
      })),
      consent: {
        dpdpAccepted: values.dpdpAccepted,
        aiResumeProcessingAccepted: values.aiResumeProcessingAccepted,
        analyticsAccepted: false,
        recordedAt: now,
        policyVersion: "dpdp-2026.1",
      },
      source: "simulated",
    };

    await updateProfile.mutateAsync(nextProfile);
    setLocale(values.preferredLanguage);
    setOnboardingComplete(true);
    pushToast({
      title: "Onboarding completed",
      description: "Your personalized skill-gap analysis and roadmap are ready.",
      variant: "success",
    });
    navigate("/app/skill-gap");
  };

  return (
    <div className="min-h-screen bg-[var(--sg-bg)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sg-border)] pb-5">
          <div>
            <p className="text-xs font-semibold text-[var(--sg-primary)]">
              Step {step} of 3 · Guided Onboarding
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[var(--sg-text)]">
              Configure your career baseline
            </h1>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--sg-text-muted)]">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`rounded px-2.5 py-1 ${
                  step === s
                    ? "bg-[var(--sg-primary)] font-semibold text-white"
                    : "bg-[var(--sg-surface-muted)]"
                }`}
              >
                0{s}
              </span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6" noValidate>
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="targetCareerId" className="block text-xs font-semibold text-[var(--sg-text)]">
                  Target Career Track
                </label>
                <select
                  id="targetCareerId"
                  {...register("targetCareerId")}
                  className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 text-sm text-[var(--sg-text)]"
                >
                  {careers.map((career) => (
                    <option key={career.id} value={career.id}>
                      {career.title} ({career.entrySalaryRangeInr})
                    </option>
                  ))}
                </select>
                {activeCareer ? (
                  <p className="mt-1.5 text-xs text-[var(--sg-text-muted)]">{activeCareer.summary}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="headline" className="block text-xs font-semibold text-[var(--sg-text)]">
                  Career Headline
                </label>
                <input
                  id="headline"
                  type="text"
                  {...register("headline")}
                  className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 text-sm text-[var(--sg-text)]"
                />
                {errors.headline ? (
                  <p role="alert" className="mt-1 text-xs text-[var(--sg-danger)]">
                    {errors.headline.message}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="educationSummary" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Current Education / Background
                  </label>
                  <input
                    id="educationSummary"
                    type="text"
                    {...register("educationSummary")}
                    className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 text-sm text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="weeklyHoursAvailable" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Study Hours / Week
                  </label>
                  <input
                    id="weeklyHoursAvailable"
                    type="number"
                    min={2}
                    max={60}
                    {...register("weeklyHoursAvailable", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 font-mono text-sm text-[var(--sg-text)]"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <p className="text-sm text-[var(--sg-text-secondary)]">
                Rate your current proficiency (0–4). Note: Name, gender, college tier, and location are excluded from scoring.
              </p>
              <div className="divide-y divide-[var(--sg-border)] rounded-xl border border-[var(--sg-border)]">
                {(activeCareer ? activeCareer.skills : skills.slice(0, 6).map((s) => ({ skillId: s.id, skillName: s.name }))).map((item) => {
                  const currentVal = skillLevels[item.skillId] ?? 0;
                  return (
                    <div
                      key={item.skillId}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <label htmlFor={`skill-${item.skillId}`} className="text-sm font-medium text-[var(--sg-text)]">
                        {item.skillName}
                      </label>
                      <select
                        id={`skill-${item.skillId}`}
                        value={currentVal}
                        onChange={(e) =>
                          setSkillLevels((prev) => ({
                            ...prev,
                            [item.skillId]: Number(e.target.value),
                          }))
                        }
                        className="rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3 py-1.5 text-xs font-medium text-[var(--sg-text)]"
                      >
                        {Object.entries(SKILL_LEVEL_LABELS).map(([lvl, label]) => (
                          <option key={lvl} value={lvl}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="preferredLanguage" className="block text-xs font-semibold text-[var(--sg-text)]">
                  Preferred Interface Language
                </label>
                <select
                  id="preferredLanguage"
                  {...register("preferredLanguage")}
                  className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2.5 text-sm text-[var(--sg-text)]"
                >
                  <option value="en">English (India)</option>
                  <option value="hi">हिन्दी (Hindi Ready)</option>
                </select>
              </div>

              <div className="space-y-3 rounded-xl border border-[var(--sg-border)] bg-[var(--sg-bg)] p-4">
                <label className="flex items-start gap-3 text-sm text-[var(--sg-text-secondary)]">
                  <input type="checkbox" {...register("dpdpAccepted")} className="mt-1 h-4 w-4" />
                  <span>
                    <strong className="text-[var(--sg-text)]">Required DPDP Consent:</strong> I consent to SkillGraph AI processing my self-reported technical skills to compute career gaps and roadmaps. You can export or delete your data anytime.
                  </span>
                </label>
                {errors.dpdpAccepted ? (
                  <p role="alert" className="text-xs text-[var(--sg-danger)]">
                    {errors.dpdpAccepted.message}
                  </p>
                ) : null}

                <label className="flex items-start gap-3 text-sm text-[var(--sg-text-secondary)]">
                  <input type="checkbox" {...register("aiResumeProcessingAccepted")} className="mt-1 h-4 w-4" />
                  <span>
                    <strong className="text-[var(--sg-text)]">Optional AI Resume Consent:</strong> Allow sending uploaded resume text to the server-side Gemini API for feedback when I explicitly click Analyze.
                  </span>
                </label>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-[var(--sg-border)] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="rounded-lg border border-[var(--sg-border-strong)] px-4 py-2 text-xs font-semibold text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
              >
                Previous Step
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => void handleNext()}
                className="rounded-lg bg-[var(--sg-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-lg bg-[var(--sg-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
              >
                Generate Skill Gap &amp; Roadmap
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

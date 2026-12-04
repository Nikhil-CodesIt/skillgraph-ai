import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { ErrorStateCard, TableSkeleton } from "../components/ui/States";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";

const ProfileEditSchema = z.object({
  headline: z.string().min(4, "Headline must be at least 4 characters.").max(140),
  educationSummary: z.string().min(2).max(200),
  graduationYear: z.number().int().min(2015).max(2032),
  weeklyHoursAvailable: z.number().int().min(2).max(60),
});

type ProfileEditValues = z.infer<typeof ProfileEditSchema>;

export default function ProfilePage() {
  const pushToast = useAppStore((s) => s.pushToast);
  const { currentUser, profile, isLoading, isError, errorMessage, refetchAll } = useWorkspaceAnalysis();
  const updateProfile = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileEditValues>({
    resolver: zodResolver(ProfileEditSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        headline: profile.headline,
        educationSummary: profile.educationSummary,
        graduationYear: profile.graduationYear,
        weeklyHoursAvailable: profile.weeklyHoursAvailable,
      });
    }
  }, [profile, reset]);

  const onSubmit = async (values: ProfileEditValues) => {
    if (!profile) return;
    await updateProfile.mutateAsync({
      ...profile,
      ...values,
    });
    pushToast({ title: "Profile saved", variant: "success" });
  };

  return (
    <WorkspaceLayout
      title="Student Profile"
      breadcrumb="Workspace / Profile"
      primaryAction={<DataSourceTag source="simulated" />}
    >
      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorStateCard message={errorMessage} onRetry={refetchAll} />
      ) : !profile || !currentUser ? null : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 lg:col-span-8">
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
              Profile Details
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="profile-headline" className="block text-xs font-semibold text-[var(--sg-text)]">
                  Headline
                </label>
                <input
                  id="profile-headline"
                  type="text"
                  {...register("headline")}
                  className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2 text-sm text-[var(--sg-text)]"
                />
                {errors.headline ? (
                  <p role="alert" className="mt-1 text-xs text-[var(--sg-danger)]">
                    {errors.headline.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="profile-edu" className="block text-xs font-semibold text-[var(--sg-text)]">
                  Education / Prior Experience
                </label>
                <input
                  id="profile-edu"
                  type="text"
                  {...register("educationSummary")}
                  className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2 text-sm text-[var(--sg-text)]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-grad" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Graduation Year
                  </label>
                  <input
                    id="profile-grad"
                    type="number"
                    {...register("graduationYear", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2 font-mono text-sm text-[var(--sg-text)]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-hours" className="block text-xs font-semibold text-[var(--sg-text)]">
                    Weekly Learning Budget (hours)
                  </label>
                  <input
                    id="profile-hours"
                    type="number"
                    {...register("weeklyHoursAvailable", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] px-3.5 py-2 font-mono text-sm text-[var(--sg-text)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[var(--sg-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)]"
              >
                Save Changes
              </button>
            </form>
          </section>

          <aside className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 lg:col-span-4 h-fit">
            <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
              Fairness Exclusion Policy
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--sg-text-muted)]">
              SkillGraph AI intentionally omits name, gender, college tier, and city from all scoring engines and AI recommendation prompts.
            </p>
            <div className="mt-4 border-t border-[var(--sg-border)] pt-4 text-xs text-[var(--sg-text-secondary)] space-y-1.5">
              <p>
                <strong>Account:</strong> {currentUser.fullName}
              </p>
              <p>
                <strong>Role:</strong> {currentUser.role}
              </p>
              <p>
                <strong>Email:</strong> {currentUser.email}
              </p>
            </div>
          </aside>
        </div>
      )}
    </WorkspaceLayout>
  );
}

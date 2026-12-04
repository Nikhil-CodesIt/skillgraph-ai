import { ShieldCheck } from "lucide-react";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { FEATURE_STATUS_MATRIX } from "../data/featureMatrix";
import { DEMO_PERSONAS } from "../mocks/fixtures";
import { SEED_CAREERS } from "../data/taxonomy";
import { computeSkillGapAnalysis } from "../utils/skillGap";

export default function MentorAdminPage() {
  const studentBundles = [DEMO_PERSONAS.aarav, DEMO_PERSONAS.ananya, DEMO_PERSONAS.rohan].filter(
    Boolean
  );

  return (
    <WorkspaceLayout
      title="Mentor & Placement Console"
      breadcrumb="Workspace / Phase 3 / Role-Guarded Console"
      primaryAction={<DataSourceTag source="simulated" detail="Demo cohort analytics" />}
    >
      <div className="space-y-8">
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--sg-violet)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>RBAC Protected Route · Allowed Roles: Mentor, Admin</span>
          </div>
          <h2 className="mt-2 font-display text-lg font-bold text-[var(--sg-text)]">
            Student Cohort Readiness Snapshot
          </h2>
          <p className="mt-1 text-xs text-[var(--sg-text-muted)]">
            Mentors view aggregate skill readiness without demographic attributes or raw private resumes.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[var(--sg-border)] text-xs font-semibold text-[var(--sg-text-muted)]">
                <tr>
                  <th className="py-2.5 pr-4">Learner</th>
                  <th className="py-2.5 px-3">Target Career</th>
                  <th className="py-2.5 px-3 text-right">Readiness</th>
                  <th className="py-2.5 pl-4">Top Priority Gap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sg-border)]">
                {studentBundles.map((bundle) => {
                  if (!bundle) return null;
                  const career =
                    SEED_CAREERS.find((c) => c.id === bundle.profile.targetCareerId) ??
                    SEED_CAREERS[0];
                  if (!career) return null;
                  const analysis = computeSkillGapAnalysis(bundle.profile.skills, career);
                  return (
                    <tr key={bundle.user.id}>
                      <td className="py-3 pr-4 font-medium text-[var(--sg-text)]">
                        {bundle.user.fullName}
                      </td>
                      <td className="py-3 px-3 text-xs text-[var(--sg-text-secondary)]">
                        {career.title}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[var(--sg-primary)]">
                        {analysis.matchPercentage}%
                      </td>
                      <td className="py-3 pl-4 text-xs text-[var(--sg-text-muted)]">
                        {analysis.rankedGaps[0]?.skillName ?? "On target"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
            System Architecture &amp; Feature Readiness Matrix
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-[var(--sg-border)] text-[var(--sg-text-muted)]">
                <tr>
                  <th className="py-2 pr-4">Feature</th>
                  <th className="py-2 px-3">Phase</th>
                  <th className="py-2 px-3">Mode</th>
                  <th className="py-2 pl-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sg-border)]">
                {FEATURE_STATUS_MATRIX.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-2.5 pr-4 font-medium text-[var(--sg-text)]">{row.feature}</td>
                    <td className="py-2.5 px-3 text-[var(--sg-text-muted)]">{row.phase}</td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--sg-primary)]">{row.mode}</td>
                    <td className="py-2.5 pl-4 text-[var(--sg-text-secondary)]">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}

import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileText,
  GitBranch,
  Map as MapIcon,
  ShieldCheck,
  Sliders,
  Stethoscope,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../app/store";
import { ProductPreviewHero } from "../components/landing/ProductPreviewHero";
import { PriorityBadge } from "../components/skill-intel/PriorityBadge";
import { SkillComparisonBar } from "../components/skill-intel/SkillComparisonBar";
import { authService } from "../services";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Calibrate Your Skill Baseline",
    description:
      "Select a target role and rate your current proficiency (0–4), or import evidence from your resume and GitHub repositories.",
    icon: Sliders,
  },
  {
    step: "02",
    title: "Compare Against Industry Benchmarks",
    description:
      "Evaluate every required and supporting competency against O*NET-aligned target levels weighted by role importance (1–5).",
    icon: BarChart3,
  },
  {
    step: "03",
    title: "Generate AI Skill Prescriptions",
    description:
      "Receive root-cause diagnostics, prerequisite checks, coding exercises, projects, and structured stages for each weak skill.",
    icon: Stethoscope,
  },
  {
    step: "04",
    title: "Execute Roadmap & Track Readiness",
    description:
      "Follow prioritized milestones, pass checkpoints, and watch your Career Readiness Score update in real time.",
    icon: MapIcon,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const currentUser = useAppStore((s) => s.currentUser);
  const setUser = useAppStore((s) => s.setUser);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const pushToast = useAppStore((s) => s.pushToast);

  const handleStartAnalysis = async (destination = "/app/skill-gap") => {
    if (currentUser) {
      navigate(destination);
      return;
    }
    const res = await authService.loginWithDemoPersona("nikhil");
    if (res.ok) {
      setUser(res.value);
      setOnboardingComplete(true);
      pushToast({
        title: `Workspace ready for ${res.value.fullName}`,
        description: "Loaded live Skill Gap & Prescription workspace.",
        variant: "info",
      });
      navigate(destination);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#17243B]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E3E8F0] bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4 lg:px-8">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#101D3A] whitespace-nowrap shrink-0"
          >
            SkillGraph AI
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-[#68758A] md:flex"
          >
            <a
              href="#how-it-works"
              className="transition-colors hover:text-[#17243B] whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#skill-gap"
              className="transition-colors hover:text-[#17243B] whitespace-nowrap shrink-0"
            >
              Skill Gap
            </a>
            <a
              href="#prescriptions"
              className="transition-colors hover:text-[#17243B] whitespace-nowrap shrink-0"
            >
              Prescriptions
            </a>
            <a
              href="#intelligence"
              className="transition-colors hover:text-[#17243B] whitespace-nowrap shrink-0"
            >
              Platform
            </a>
          </nav>

          <div className="shrink-0">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center rounded-lg bg-[#3478F6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap shrink-0"
            >
              Start Skill Analysis
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="border-b border-[#E3E8F0] bg-[#FFFFFF] py-14 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:px-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-xs font-semibold tracking-wide text-[#3478F6]">
                Career Intelligence &amp; Skill Gap Platform
              </p>

              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-[#101D3A] [text-wrap:balance]"
                style={{ fontSize: "clamp(2.25rem, 3.6vw, 3.25rem)", lineHeight: 1.1 }}
              >
                Know Your Skill Gaps. Build Your Career Advantage.
              </h1>

              <p className="mt-5 text-base leading-relaxed text-[#68758A]">
                Analyze your technical skills, discover industry requirements, identify missing
                competencies, and receive an AI-powered learning prescription to become
                career-ready.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => void handleStartAnalysis("/app/skill-gap")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3478F6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap"
                >
                  <span>Start Skill Analysis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E3E8F0] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#17243B] transition-colors hover:border-[#3478F6] whitespace-nowrap"
                >
                  Explore Platform
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E3E8F0] pt-5 text-xs text-[#68758A]">
                <span>12+ Industry Role Benchmarks</span>
                <span aria-hidden="true">·</span>
                <span>Explainable Weighted Scoring</span>
                <span aria-hidden="true">·</span>
                <span>India DPDP Ready</span>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <ProductPreviewHero
                onStartAnalysis={() => void handleStartAnalysis("/app/skill-gap")}
              />
            </motion.div>
          </div>
        </section>

        {/* SECTION 1: HOW SKILLGRAPH AI WORKS */}
        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#3478F6]">Diagnostic Methodology</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#101D3A] sm:text-3xl [text-wrap:balance]">
                How SkillGraph AI Works
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                Every recommendation is grounded in an explicit formula comparing your technical
                proficiency against real role weights — with zero demographic bias.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="rounded-xl border border-[#E3E8F0] bg-[#FFFFFF] p-6 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#3478F6]">
                        {item.step}
                      </span>
                      <Icon className="h-4 w-4 text-[#101D3A]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[#17243B]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#68758A]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: CAREER SKILL GAP ANALYSIS */}
        <section id="skill-gap" className="border-y border-[#E3E8F0] bg-[#FFFFFF] py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#3478F6]">Core Diagnostic Engine</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#101D3A] sm:text-3xl [text-wrap:balance]">
                Career Skill Gap Analysis
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#68758A]">
                Instead of vague skill lists, SkillGraph AI quantifies each gap using role
                importance weights and ranks critical deficiencies first so you invest study time
                where hiring teams evaluate hardest.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-[#17243B]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19B99A]" aria-hidden="true" />
                  <span>
                    <strong>Priority Classification:</strong> Separates Critical Gaps, High
                    Priority, Medium Priority, and Achieved competencies.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19B99A]" aria-hidden="true" />
                  <span>
                    <strong>Multi-Chart Diagnostics:</strong> Proficiency radar, deficiency heatmap,
                    distribution breakdown, and interactive skill dependency graph.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19B99A]" aria-hidden="true" />
                  <span>
                    <strong>Transparent Reasoning:</strong> Inspect the exact weight math and role
                    rationale behind every skill priority score.
                  </span>
                </li>
              </ul>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => void handleStartAnalysis("/app/skill-gap")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#101D3A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#192c54]"
                >
                  <span>Inspect Skill Gap Matrix</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E3E8F0] bg-[#F4F6FA] p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E3E8F0] pb-3 text-xs">
                <span className="font-semibold text-[#17243B]">
                  Sample Competency Comparison · Backend Systems
                </span>
                <span className="font-mono text-[#68758A]">Scale 0–4</span>
              </div>

              <div className="mt-4 space-y-4">
                {[
                  {
                    name: "SQL & Relational Schema Design",
                    curr: 1,
                    req: 4,
                    gap: 3,
                    score: 22.5,
                  },
                  {
                    name: "System Design & Caching",
                    curr: 1,
                    req: 3,
                    gap: 2,
                    score: 12,
                  },
                  {
                    name: "Docker & Cloud Deployment",
                    curr: 1,
                    req: 3,
                    gap: 2,
                    score: 10,
                  },
                  {
                    name: "Node.js & REST Architecture",
                    curr: 3,
                    req: 3,
                    gap: 0,
                    score: 0,
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="rounded-lg border border-[#E3E8F0] bg-[#FFFFFF] p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#17243B]">{row.name}</span>
                      <PriorityBadge
                        tier={
                          row.gap === 0
                            ? "Achieved"
                            : row.score >= 12
                              ? "Critical"
                              : row.score >= 8
                                ? "High"
                                : "Medium"
                        }
                      />
                    </div>
                    <SkillComparisonBar currentLevel={row.curr} targetLevel={row.req} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 & 4: AI PRESCRIPTION ENGINE & PERSONALIZED LEARNING ROADMAPS */}
        <section id="prescriptions" className="py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 lg:grid-cols-2 lg:px-8">
            <article className="rounded-xl border border-[#E3E8F0] bg-[#FFFFFF] p-7 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#8657E8]">
                  AI Skill Prescription Engine
                </span>
                <Stethoscope className="h-4 w-4 text-[#8657E8]" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#101D3A]">
                Turn Every Weak Skill Into an Actionable Plan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#68758A]">
                For every identified skill deficiency across 9 technical domains, generate learning
                objectives, prerequisite checks, beginner-to-advanced stages, coding exercises,
                practical projects, and assessment checkpoints.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-3">
                  <p className="font-mono font-bold text-[#17243B]">9 Domains</p>
                  <p className="mt-0.5 text-[#68758A]">Languages, Web, Cloud, Data, ML, Security</p>
                </div>
                <div className="rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] p-3">
                  <p className="font-mono font-bold text-[#19B99A]">Impact Simulator</p>
                  <p className="mt-0.5 text-[#68758A]">Preview readiness lift before studying</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleStartAnalysis("/app/prescription")}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#8657E8] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <span>Open Prescription Engine</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>

            <article className="rounded-xl border border-[#E3E8F0] bg-[#FFFFFF] p-7 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#3478F6]">
                  Personalized Learning Roadmaps
                </span>
                <MapIcon className="h-4 w-4 text-[#3478F6]" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#101D3A]">
                Sequenced Stages With Dependency Clarity
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#68758A]">
                Organizes Foundation, Core Fluency, and Production Proof stages so you clear
                prerequisites before advanced frameworks, complete verified milestones, and track
                estimated hours remaining.
              </p>

              <div className="mt-5 space-y-2.5 text-xs">
                {[
                  { stage: "Stage 1 · Foundation: SQL & Query Tuning", status: "Completed", color: "text-[#19B99A]" },
                  { stage: "Stage 2 · Core Fluency: APIs & Auth Security", status: "Active Focus", color: "text-[#3478F6]" },
                  { stage: "Stage 3 · Production Proof: Docker & Caching", status: "Upcoming", color: "text-[#68758A]" },
                ].map((st) => (
                  <div
                    key={st.stage}
                    className="flex items-center justify-between rounded-lg border border-[#E3E8F0] bg-[#F4F6FA] px-3.5 py-2.5"
                  >
                    <span className="font-medium text-[#17243B]">{st.stage}</span>
                    <span className={`font-semibold ${st.color}`}>{st.status}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void handleStartAnalysis("/app/roadmap")}
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E3E8F0] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#17243B] transition-colors hover:border-[#3478F6]"
              >
                <span>View Learning Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          </div>
        </section>

        {/* SECTION 5, 6 & 7: RESUME INTELLIGENCE, GITHUB ANALYSIS, JOB READINESS */}
        <section id="intelligence" className="border-t border-[#E3E8F0] bg-[#FFFFFF] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#3478F6]">Evidence &amp; Employability</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#101D3A] sm:text-3xl [text-wrap:balance]">
                Resume, GitHub &amp; Job Readiness Verification
              </h2>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
              <article className="flex flex-col justify-between rounded-xl border border-[#E3E8F0] bg-[#F4F6FA] p-6">
                <div>
                  <FileText className="h-5 w-5 text-[#8657E8]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-bold text-[#17243B]">
                    Resume Intelligence
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#68758A]">
                    Server-side Gemini evaluation checks keyword alignment against your target role
                    and explains every suggested revision with direct evidence snippets.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleStartAnalysis("/app/resume")}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  Open Resume Analyzer <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>

              <article className="flex flex-col justify-between rounded-xl border border-[#E3E8F0] bg-[#F4F6FA] p-6">
                <div>
                  <GitBranch className="h-5 w-5 text-[#3478F6]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-bold text-[#17243B]">
                    GitHub Skill Analysis
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#68758A]">
                    Connect any public GitHub username via our backend REST proxy to inspect
                    primary languages, active repositories, and star telemetry.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleStartAnalysis("/app/dev-profiles")}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  Open GitHub Analyzer <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>

              <article className="flex flex-col justify-between rounded-xl border border-[#E3E8F0] bg-[#F4F6FA] p-6">
                <div>
                  <Briefcase className="h-5 w-5 text-[#19B99A]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-bold text-[#17243B]">
                    Job Readiness Assessment
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#68758A]">
                    Benchmark your readiness against internships and fresher roles with transparent
                    skill-fit scoring and one-click DPDP data export or deletion.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleStartAnalysis("/app/opportunities")}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6] hover:underline"
                >
                  View Matching Roles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 8: FINAL CTA */}
        <section className="bg-[#101D3A] py-14 text-white lg:py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center lg:px-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#19B99A]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Transparent Formulas · English &amp; Hindi Ready · Full Data Control</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Ready to pinpoint your exact skill gaps?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Launch an interactive workspace immediately or sign in to personalize your target
                career track.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void handleStartAnalysis("/app/skill-gap")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#3478F6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2564DB] whitespace-nowrap"
              >
                <span>Start Skill Analysis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/auth"
                className="rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E3E8F0] bg-[#FFFFFF] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs text-[#68758A] sm:flex-row sm:items-center lg:px-8">
          <p>SkillGraph AI · Career Intelligence &amp; Skill Gap Platform</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-[#17243B]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#17243B]">
              Terms of Service
            </Link>
            <Link to="/auth/verify-email" className="hover:text-[#17243B]">
              Email Verification
            </Link>
            <Link to="/auth/reset-password" className="hover:text-[#17243B]">
              Reset Password
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

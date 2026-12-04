import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PriorityBadge } from "../skill-intel/PriorityBadge";
import { SkillComparisonBar } from "../skill-intel/SkillComparisonBar";

const BENCHMARK_ROWS = [
  {
    name: "SQL & Query Optimization",
    current: 1,
    required: 4,
    tier: "Critical" as const,
  },
  {
    name: "System Design & Caching",
    current: 1,
    required: 3,
    tier: "High" as const,
  },
  {
    name: "Docker & Cloud Pipelines",
    current: 2,
    required: 3,
    tier: "Medium" as const,
  },
  {
    name: "Node.js & REST APIs",
    current: 3,
    required: 3,
    tier: "Achieved" as const,
  },
];

export function AuthHeroVisuals() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#101D3A] px-6 py-10 text-white sm:px-10 lg:px-12 lg:py-12">
      {/* Subtle Architectural Grid Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 space-y-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#19B99A]">
            Career Intelligence Workspace
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            Identify Skill Gaps. Execute Your Career Roadmap.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            SkillGraph AI benchmarks your technical skills against industry role standards,
            prioritizes critical deficiencies, and builds personalized learning prescriptions.
          </p>
        </div>

        {/* Realistic Skill Analysis Dashboard Preview */}
        <div className="rounded-xl border border-white/15 bg-[#162547]/90 p-5 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] text-slate-300">Sample Readiness Benchmark</p>
              <p className="font-display text-sm font-bold text-white">
                Backend Engineer · Current vs Required Skills
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xl font-bold tabular-nums text-[#19B99A]">54%</span>
              <span className="ml-1.5 text-[11px] text-slate-300">Readiness</span>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {BENCHMARK_ROWS.map((row) => (
              <div key={row.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-100">{row.name}</span>
                  <PriorityBadge tier={row.tier} />
                </div>
                <SkillComparisonBar
                  currentLevel={row.current}
                  targetLevel={row.required}
                  heightClass="h-2"
                  showLabels={false}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-300">
            <span>Formula: Weighted Skill Sum / Target Weight</span>
            <span className="font-mono text-[#19B99A]">9 Domains Supported</span>
          </div>
        </div>
      </div>

      {/* Bottom Trust & Fairness Summary */}
      <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 text-xs text-slate-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19B99A]" aria-hidden="true" />
          <span>Deterministic skill weighting with live Gemini resume &amp; prescription guidance.</span>
        </div>
        <div className="flex items-start gap-2.5 text-xs text-slate-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3478F6]" aria-hidden="true" />
          <span>India DPDP ready: export or erase your profile data anytime.</span>
        </div>
      </div>
    </div>
  );
}

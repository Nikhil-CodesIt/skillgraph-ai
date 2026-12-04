import type { Roadmap, RoadmapResource, RoadmapStep, SkillGapResult } from "../types/domain";

const SKILL_RESOURCES: Record<string, RoadmapResource[]> = {
  sql: [
    {
      title: "SQLBolt Interactive Lessons & Window Functions",
      provider: "SQLBolt",
      type: "Documentation",
      url: "https://sqlbolt.com/",
      free: true,
    },
    {
      title: "Mode SQL Tutorial — Intermediate Joins & Aggregations",
      provider: "Mode Analytics",
      type: "Practice Project",
      url: "https://mode.com/sql-tutorial/",
      free: true,
    },
  ],
  "pandas-numpy": [
    {
      title: "10 Minutes to Pandas & GroupBy Cookbooks",
      provider: "pandas.pydata.org",
      type: "Documentation",
      url: "https://pandas.pydata.org/docs/user_guide/10min.html",
      free: true,
    },
    {
      title: "Kaggle Pandas Micro-Course",
      provider: "Kaggle Learn",
      type: "Practice Project",
      url: "https://www.kaggle.com/learn/pandas",
      free: true,
    },
  ],
  "ts-js": [
    {
      title: "TypeScript Handbook — Narrowing & Generics",
      provider: "typescriptlang.org",
      type: "Documentation",
      url: "https://www.typescriptlang.org/docs/handbook/intro.html",
      free: true,
    },
    {
      title: "Type Challenges (Beginner to Medium)",
      provider: "GitHub Open Source",
      type: "Problem Set",
      url: "https://github.com/type-challenges/type-challenges",
      free: true,
    },
  ],
  react: [
    {
      title: "React Official Docs — Thinking in React & Hooks",
      provider: "react.dev",
      type: "Documentation",
      url: "https://react.dev/learn",
      free: true,
    },
  ],
  "node-express": [
    {
      title: "Express Production Best Practices: Security & Validation",
      provider: "expressjs.com",
      type: "Documentation",
      url: "https://expressjs.com/en/advanced/best-practice-security.html",
      free: true,
    },
  ],
  "html-css-a11y": [
    {
      title: "MDN Web Accessibility & WAI-ARIA Authoring Practices",
      provider: "MDN / W3C",
      type: "Documentation",
      url: "https://www.w3.org/WAI/ARIA/apg/",
      free: true,
    },
  ],
  testing: [
    {
      title: "Testing Library & Vitest Guiding Principles",
      provider: "testing-library.com",
      type: "Documentation",
      url: "https://testing-library.com/docs/guiding-principles/",
      free: true,
    },
  ],
  "data-viz": [
    {
      title: "Storytelling with Data & Dashboard Design Fundamentals",
      provider: "Microsoft Learn Power BI",
      type: "Course",
      url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
      free: true,
    },
  ],
  statistics: [
    {
      title: "Seeing Theory — Visual Introduction to Probability & Statistics",
      provider: "Brown University",
      type: "Course",
      url: "https://seeing-theory.brown.edu/",
      free: true,
    },
  ],
};

function getPhase(gap: number, requirementType: "required" | "nice_to_have"): RoadmapStep["phase"] {
  if (requirementType === "required" && gap >= 2) return "Foundation";
  if (requirementType === "required") return "Core Fluency";
  return "Production Proof";
}

export function buildRoadmapFromSkillGaps(
  analysis: SkillGapResult,
  existingStatuses: Record<string, RoadmapStep["status"]> = {}
): Roadmap {
  const gapsToLearn = analysis.rankedGaps.length > 0 ? analysis.rankedGaps : analysis.items.slice(0, 3);

  const steps: RoadmapStep[] = gapsToLearn.map((item, idx) => {
    const stepId = `step-${analysis.careerId}-${item.skillId}`;
    const estimatedHours = Math.max(4, item.gap * item.importance * 3);
    const defaultResources: RoadmapResource[] = SKILL_RESOURCES[item.skillId] ?? [
      {
        title: `${item.skillName} Official Reference & Practice Lab`,
        provider: "Open Documentation",
        type: "Documentation",
        url: "https://roadmap.sh/",
        free: true,
      },
    ];

    return {
      id: stepId,
      skillId: item.skillId,
      skillName: item.skillName,
      phase: getPhase(item.gap, item.requirementType),
      priorityRank: idx + 1,
      estimatedHours,
      status: existingStatuses[stepId] ?? (item.gap === 0 ? "completed" : "not_started"),
      reasoning: item.reasoning,
      milestoneDeliverable:
        item.gap === 0
          ? `Document 1 portfolio artifact demonstrating ${item.skillName}.`
          : `Reach Level ${item.targetLevel}/4 in ${item.skillName} by shipping a verified project module.`,
      resources: defaultResources,
    };
  });

  return {
    id: `roadmap-${analysis.careerId}`,
    careerId: analysis.careerId,
    careerTitle: analysis.careerTitle,
    generatedAt: new Date().toISOString(),
    steps,
    source: "simulated",
  };
}

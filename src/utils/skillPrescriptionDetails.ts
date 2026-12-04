import type { WeakSkillPrescription } from "../schemas/prescription";
import type { SkillGapItem } from "../types/domain";
import { getShortSkillLabel } from "./prescriptionEngine";

export interface SkillCurriculumDetail {
  overview: string;
  whyItMatters: string;
  objectives: string[];
  stages: Array<{ level: string; title: string; focus: string }>;
  recommendedTopics: string[];
  checkpoints: string[];
}

const SPECIFIC_SKILL_CURRICULUM: Record<
  string,
  {
    topics: string[];
    objectives: string[];
    checkpoints: string[];
    stages: Array<{ level: string; title: string; focus: string }>;
  }
> = {
  sql: {
    topics: [
      "3NF Normalization & Foreign Keys",
      "Multi-Table Joins & CTEs",
      "Window Functions (RANK, LAG, SUM OVER)",
      "B-Tree Indexing & EXPLAIN ANALYZE",
    ],
    objectives: [
      "Design normalized relational schemas with clean primary and foreign key constraints.",
      "Write analytical window queries and multi-table joins without N+1 bottlenecks.",
      "Diagnose slow queries using EXPLAIN execution plans and composite indexes.",
    ],
    checkpoints: [
      "Complete 8 relational join & aggregation queries without syntax hints.",
      "Design a normalized schema for an orders/inventory domain with 5+ tables.",
      "Optimize a slow query using composite indexes and verify reduced cost.",
    ],
    stages: [
      { level: "Beginner", title: "SELECT, Filtering & Joins", focus: "INNER/LEFT joins, GROUP BY, HAVING, and constraints." },
      { level: "Intermediate", title: "CTEs & Window Analytics", focus: "Subqueries, recursive CTEs, and rolling aggregations." },
      { level: "Advanced", title: "Indexing & Transactions", focus: "ACID isolation levels, B-Tree indexes, and query tuning." },
    ],
  },
  "system-design": {
    topics: [
      "Load Balancing & Reverse Proxies",
      "Redis Caching & Cache Invalidation",
      "Rate Limiting & Idempotency",
      "Message Queues & Sharding Basics",
    ],
    objectives: [
      "Model read/write throughput, latency budgets, and storage bottlenecks.",
      "Apply cache-aside patterns, TTL strategies, and token-bucket rate limiting.",
      "Architect fault-tolerant async pipelines using dead-letter queues.",
    ],
    checkpoints: [
      "Sketch an end-to-end URL shortener or notification service with cache layer.",
      "Identify single points of failure and propose replication strategy.",
      "Explain cache stampede prevention and idempotent retry keys.",
    ],
    stages: [
      { level: "Beginner", title: "Client-Server & DNS", focus: "HTTP lifecycle, stateless APIs, and vertical vs horizontal scaling." },
      { level: "Intermediate", title: "Caching & Databases", focus: "Read replicas, Redis caching, and CDN edge delivery." },
      { level: "Advanced", title: "Distributed Reliability", focus: "Async queues, partitioning, observability, and backpressure." },
    ],
  },
  "docker-cloud": {
    topics: [
      "Multi-Stage Dockerfiles",
      "Docker Compose Local Stacks",
      "CI/CD Automated Container Builds",
      "Healthchecks, Env Secrets & Rollbacks",
    ],
    objectives: [
      "Package full-stack services in lean multi-stage Docker containers.",
      "Orchestrate app + database dependencies cleanly with Docker Compose.",
      "Deploy container images safely with non-root users and health probes.",
    ],
    checkpoints: [
      "Reduce container image size using multi-stage builds and .dockerignore.",
      "Run API + Postgres stack locally via single Compose configuration.",
      "Verify automated build, lint, and test pipeline in GitHub Actions.",
    ],
    stages: [
      { level: "Beginner", title: "Images & Containers", focus: "Layers, ports, volume mounts, and environment variables." },
      { level: "Intermediate", title: "Compose & Networking", focus: "Service discovery, healthchecks, and multi-stage builds." },
      { level: "Advanced", title: "Cloud Runtime & CI/CD", focus: "Container registries, zero-downtime deploys, and resource limits." },
    ],
  },
  "security-basics": {
    topics: [
      "OWASP Top 10 Mitigations",
      "JWT vs HttpOnly Session Auth",
      "RBAC Authorization Middleware",
      "Input Schema Validation & Rate Limits",
    ],
    objectives: [
      "Enforce strict Zod input validation and parameterized database queries.",
      "Implement role-based access control without leaking sensitive stack traces.",
      "Mitigate XSS, CSRF, SSRF, and broken object-level authorization.",
    ],
    checkpoints: [
      "Audit an API endpoint for IDOR, injection, and missing auth checks.",
      "Configure secure cookie flags (HttpOnly, SameSite, Secure) and CORS.",
      "Implement automated negative security tests returning 401/403 correctly.",
    ],
    stages: [
      { level: "Beginner", title: "Validation & Secrets", focus: "Never commit keys, sanitize inputs, and enforce HTTPS." },
      { level: "Intermediate", title: "AuthN & AuthZ", focus: "Password hashing, token expiry, and server-side RBAC." },
      { level: "Advanced", title: "OWASP Threat Modeling", focus: "Rate limiting, audit logs, and dependency vulnerability hygiene." },
    ],
  },
  "node-express": {
    topics: [
      "REST Resource Routing & Status Codes",
      "Middleware Error Handling",
      "Zod Request Validation",
      "Structured Logging & Graceful Shutdown",
    ],
    objectives: [
      "Structure modular Express routers, controllers, and typed service layers.",
      "Validate payloads strictly at API boundaries with clear 400/422 errors.",
      "Handle async failures cleanly without crashing the Node event loop.",
    ],
    checkpoints: [
      "Build a typed CRUD API with pagination, filtering, and Zod validation.",
      "Add centralized error middleware returning safe JSON error contracts.",
      "Write integration tests covering happy path and invalid inputs.",
    ],
    stages: [
      { level: "Beginner", title: "Routes & JSON Responses", focus: "Express routing, query params, and proper HTTP codes." },
      { level: "Intermediate", title: "Validation & Middleware", focus: "Async error wrappers, CORS, and repository pattern." },
      { level: "Advanced", title: "Production Hardening", focus: "Timeouts, structured logs, and connection pooling." },
    ],
  },
  react: {
    topics: [
      "Component Composition & Props",
      "Hooks, State & Derived Values",
      "Server State with React Query",
      "Accessible Forms & Error Boundaries",
    ],
    objectives: [
      "Build modular React components with clean TypeScript interfaces.",
      "Manage async loading, error, and empty states without race conditions.",
      "Ensure keyboard accessibility and predictable state updates.",
    ],
    checkpoints: [
      "Refactor a multi-section view into reusable typed UI components.",
      "Implement validated form handling with inline error announcements.",
      "Add React Query caching and optimistic UI state updates.",
    ],
    stages: [
      { level: "Beginner", title: "JSX, Props & State", focus: "Declarative rendering, lists/keys, and controlled inputs." },
      { level: "Intermediate", title: "Hooks & Data Fetching", focus: "useMemo, custom hooks, and React Query." },
      { level: "Advanced", title: "Performance & A11y", focus: "Code-splitting, error boundaries, and WCAG keyboard flows." },
    ],
  },
};

export function buildSkillCurriculumDetail(
  prescription: WeakSkillPrescription,
  gapItem: SkillGapItem | undefined,
  careerTitle: string
): SkillCurriculumDetail {
  const shortName = getShortSkillLabel(prescription.skillName);
  const specific = SPECIFIC_SKILL_CURRICULUM[prescription.skillId];

  const topics = specific?.topics ?? [
    `${shortName} Core Mental Models`,
    `Practical Patterns for ${careerTitle}`,
    `Debugging, Testing & Performance`,
    `Production Integration Checklist`,
  ];

  const objectives = specific?.objectives ?? [
    `Close the ${prescription.gapPercentage}% gap in ${shortName} from level ${prescription.currentLevel}/4 to ${prescription.targetLevel}/4.`,
    `Apply ${shortName} directly inside a portfolio-grade ${careerTitle} deliverable.`,
    `Pass timed verification exercises and document trade-offs clearly.`,
  ];

  const stages = specific?.stages ?? [
    {
      level: "Beginner",
      title: `Foundations of ${shortName}`,
      focus: `Clear core prerequisites (${prescription.prerequisites.map((p) => p.concept).slice(0, 2).join(", ")}) and core syntax.`,
    },
    {
      level: "Intermediate",
      title: `Applied ${shortName} Workflows`,
      focus: `Implement real-world modules, edge-case handling, and automated checks.`,
    },
    {
      level: "Advanced",
      title: `Production Mastery for ${careerTitle}`,
      focus: `Benchmark performance, security boundaries, and architecture trade-offs.`,
    },
  ];

  const checkpoints = specific?.checkpoints ?? [
    `Complete 3+ targeted ${shortName} practice exercises without reference solutions.`,
    `Ship a documented mini-project demonstrating ${shortName} at level ${prescription.targetLevel}/4.`,
    `Verify readiness lift (${prescription.expectedImprovement}) via self-assessment review.`,
  ];

  return {
    overview: `Targeted ${prescription.domain} improvement plan advancing ${prescription.skillName} from level ${prescription.currentLevel}/4 to industry target ${prescription.targetLevel}/4 (~${prescription.estimatedLearningHours} hrs).`,
    whyItMatters:
      gapItem?.rationale ||
      `${prescription.skillName} carries a ${prescription.industryDemandScore}/100 industry demand score and lifts your ${careerTitle} match by +${prescription.careerImpactScore}%.`,
    objectives,
    stages,
    recommendedTopics: topics,
    checkpoints,
  };
}

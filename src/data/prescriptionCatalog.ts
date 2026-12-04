import type { CuratedResource, PracticeProblem, ProjectRecommendation } from "../schemas/prescription";

export interface SkillDomainMetadata {
  domain: string;
  industryDemandScore: number;
  baseHoursPerLevel: number;
  prerequisites: Array<{ concept: string; skillId?: string }>;
  resources: CuratedResource[];
}

export const SUPPORTED_DOMAIN_CATALOG: Array<{
  domain: string;
  items: string[];
  linkedSkillId: string;
}> = [
  {
    domain: "Programming Languages",
    items: ["Java", "Python", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust"],
    linkedSkillId: "ts-js",
  },
  {
    domain: "Web Development",
    items: ["HTML", "CSS", "JavaScript", "React", "Angular", "Vue", "Next.js", "Node.js", "Express.js"],
    linkedSkillId: "react",
  },
  {
    domain: "Backend Development",
    items: ["REST APIs", "GraphQL", "Authentication", "Authorization", "Database Design", "Microservices", "System Design"],
    linkedSkillId: "node-express",
  },
  {
    domain: "Databases",
    items: ["SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis"],
    linkedSkillId: "sql",
  },
  {
    domain: "Cloud & DevOps",
    items: ["Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD"],
    linkedSkillId: "docker-cloud",
  },
  {
    domain: "Data Science",
    items: ["Statistics", "Python", "Pandas", "NumPy", "Data Visualization", "SQL", "Machine Learning"],
    linkedSkillId: "pandas-numpy",
  },
  {
    domain: "Machine Learning",
    items: ["Mathematics", "Statistics", "Data Cleaning", "Feature Engineering", "Model Evaluation", "Deep Learning", "NLP"],
    linkedSkillId: "ml-dl",
  },
  {
    domain: "Cyber Security",
    items: ["Networking", "Linux", "OWASP", "Web Security", "Ethical Hacking"],
    linkedSkillId: "security-basics",
  },
  {
    domain: "Mobile Development",
    items: ["Android", "Kotlin", "Flutter", "React Native"],
    linkedSkillId: "mobile-dev",
  },
];

export const SKILL_DOMAIN_META: Record<string, SkillDomainMetadata> = {
  "ts-js": {
    domain: "Programming Languages",
    industryDemandScore: 95,
    baseHoursPerLevel: 14,
    prerequisites: [
      { concept: "Programming Fundamentals & Control Flow" },
      { concept: "HTML & Browser DOM Basics", skillId: "html-css-a11y" },
      { concept: "Asynchronous Promises & Event Loop" },
    ],
    resources: [
      { title: "TypeScript Official Handbook", provider: "typescriptlang.org", type: "Official Guide", url: "https://www.typescriptlang.org/docs/handbook/intro.html", free: true },
      { title: "JavaScript.info Modern Tutorial", provider: "javascript.info", type: "Interactive Platform", url: "https://javascript.info/", free: true },
      { title: "Full TypeScript Course for Engineers", provider: "freeCodeCamp (YouTube)", type: "YouTube Course", url: "https://www.youtube.com/watch?v=30LWjhZzg50", free: true },
    ],
  },
  python: {
    domain: "Programming Languages",
    industryDemandScore: 96,
    baseHoursPerLevel: 12,
    prerequisites: [
      { concept: "Variables, Loops & Functions" },
      { concept: "CLI & Virtual Environments" },
    ],
    resources: [
      { title: "Official Python 3 Tutorial", provider: "docs.python.org", type: "Documentation", url: "https://docs.python.org/3/tutorial/", free: true },
      { title: "CS50P: Introduction to Programming with Python", provider: "Harvard / YouTube", type: "YouTube Course", url: "https://cs50.harvard.edu/python/", free: true },
      { title: "Automate the Boring Stuff with Python", provider: "Al Sweigart", type: "Book", url: "https://automatetheboringstuff.com/", free: true },
    ],
  },
  java: {
    domain: "Programming Languages",
    industryDemandScore: 91,
    baseHoursPerLevel: 16,
    prerequisites: [
      { concept: "Control Flow & Arrays" },
      { concept: "Object-Oriented Principles (Classes, Interfaces)" },
    ],
    resources: [
      { title: "Dev.java Official Learning Path", provider: "Oracle / Dev.java", type: "Official Guide", url: "https://dev.java/learn/", free: true },
      { title: "Java Developer Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/java", free: true },
    ],
  },
  "go-rust": {
    domain: "Programming Languages",
    industryDemandScore: 84,
    baseHoursPerLevel: 18,
    prerequisites: [
      { concept: "Memory & Pointer Fundamentals" },
      { concept: "Concurrency & Threads" },
    ],
    resources: [
      { title: "A Tour of Go", provider: "go.dev", type: "Interactive Platform", url: "https://go.dev/tour/welcome/1", free: true },
      { title: "The Rust Programming Language", provider: "doc.rust-lang.org", type: "Book", url: "https://doc.rust-lang.org/book/", free: true },
    ],
  },
  react: {
    domain: "Web Development",
    industryDemandScore: 94,
    baseHoursPerLevel: 15,
    prerequisites: [
      { concept: "HTML", skillId: "html-css-a11y" },
      { concept: "CSS", skillId: "html-css-a11y" },
      { concept: "JavaScript ES6", skillId: "ts-js" },
      { concept: "DOM Manipulation" },
      { concept: "Asynchronous Programming" },
    ],
    resources: [
      { title: "React Official Learn Guide", provider: "react.dev", type: "Official Guide", url: "https://react.dev/learn", free: true },
      { title: "Next.js App Router Foundations", provider: "nextjs.org", type: "Documentation", url: "https://nextjs.org/learn", free: true },
      { title: "React & TypeScript Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/react", free: true },
    ],
  },
  "html-css-a11y": {
    domain: "Web Development",
    industryDemandScore: 88,
    baseHoursPerLevel: 10,
    prerequisites: [{ concept: "Browser Box Model & Document Tree" }],
    resources: [
      { title: "Learn Accessibility", provider: "web.dev", type: "Official Guide", url: "https://web.dev/learn/accessibility", free: true },
      { title: "MDN CSS Layout & Flexbox Guide", provider: "MDN Web Docs", type: "Article", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS", free: true },
    ],
  },
  "node-express": {
    domain: "Backend Development",
    industryDemandScore: 93,
    baseHoursPerLevel: 14,
    prerequisites: [
      { concept: "JavaScript / TypeScript Async/Await", skillId: "ts-js" },
      { concept: "HTTP Status Codes, Headers & JSON" },
      { concept: "Relational Database Basics", skillId: "sql" },
    ],
    resources: [
      { title: "Node.js Official Learn Guides", provider: "nodejs.org", type: "Documentation", url: "https://nodejs.org/en/learn", free: true },
      { title: "Backend Developer Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/backend", free: true },
      { title: "REST & GraphQL API Design Best Practices", provider: "Microsoft Learn", type: "Article", url: "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design", free: true },
    ],
  },
  "system-design": {
    domain: "Backend Development",
    industryDemandScore: 92,
    baseHoursPerLevel: 18,
    prerequisites: [
      { concept: "REST APIs & Stateless Services", skillId: "node-express" },
      { concept: "SQL Indexing & Transactions", skillId: "sql" },
      { concept: "Caching & Load Balancing Concepts" },
    ],
    resources: [
      { title: "System Design Primer", provider: "GitHub Open Source", type: "Learning Roadmap", url: "https://github.com/donnemartin/system-design-primer", free: true },
      { title: "Designing Data-Intensive Applications (Summary Notes)", provider: "Martin Kleppmann", type: "Book", url: "https://dataintensive.net/", free: false },
    ],
  },
  sql: {
    domain: "Databases",
    industryDemandScore: 97,
    baseHoursPerLevel: 12,
    prerequisites: [
      { concept: "Tables, Primary & Foreign Keys" },
      { concept: "Basic Set Operations & Filtering" },
    ],
    resources: [
      { title: "SQLBolt Interactive Lessons", provider: "sqlbolt.com", type: "Interactive Platform", url: "https://sqlbolt.com/", free: true },
      { title: "PostgreSQL Official Tutorial", provider: "postgresql.org", type: "Documentation", url: "https://www.postgresql.org/docs/current/tutorial.html", free: true },
      { title: "Window Functions & Query Tuning", provider: "Mode SQL", type: "Article", url: "https://mode.com/sql-tutorial/", free: true },
    ],
  },
  "docker-cloud": {
    domain: "Cloud & DevOps",
    industryDemandScore: 94,
    baseHoursPerLevel: 15,
    prerequisites: [
      { concept: "Linux Shell & Process Basics" },
      { concept: "TCP/IP Networking & Ports" },
      { concept: "Backend Service Packaging", skillId: "node-express" },
    ],
    resources: [
      { title: "Docker Get Started Official Guide", provider: "docs.docker.com", type: "Official Guide", url: "https://docs.docker.com/get-started/", free: true },
      { title: "Kubernetes Basics Interactive Tutorials", provider: "kubernetes.io", type: "Interactive Platform", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", free: true },
      { title: "DevOps Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/devops", free: true },
    ],
  },
  "security-basics": {
    domain: "Cyber Security",
    industryDemandScore: 91,
    baseHoursPerLevel: 14,
    prerequisites: [
      { concept: "HTTP Cookies, Sessions & TLS" },
      { concept: "Linux Permissions & Networking" },
      { concept: "API Input Validation", skillId: "node-express" },
    ],
    resources: [
      { title: "OWASP Top 10 Official Documentation", provider: "owasp.org", type: "Official Guide", url: "https://owasp.org/www-project-top-ten/", free: true },
      { title: "PortSwigger Web Security Academy", provider: "PortSwigger", type: "Interactive Platform", url: "https://portswigger.net/web-security", free: true },
      { title: "Cyber Security Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/cyber-security", free: true },
    ],
  },
  dsa: {
    domain: "Programming Languages",
    industryDemandScore: 90,
    baseHoursPerLevel: 18,
    prerequisites: [
      { concept: "Recursion & Loops", skillId: "python" },
      { concept: "Big-O Time & Space Complexity" },
    ],
    resources: [
      { title: "NeetCode 150 Structured Roadmap", provider: "neetcode.io", type: "Learning Roadmap", url: "https://neetcode.io/roadmap", free: true },
      { title: "MIT 6.006 Introduction to Algorithms", provider: "MIT OpenCourseWare (YouTube)", type: "YouTube Course", url: "https://www.youtube.com/playlist?list=PLUl4u3cNGP63EdVPNLG3ToM6LaEUuStEY", free: true },
    ],
  },
  "pandas-numpy": {
    domain: "Data Science",
    industryDemandScore: 92,
    baseHoursPerLevel: 12,
    prerequisites: [
      { concept: "Python Lists, Dictionaries & Comprehensions", skillId: "python" },
      { concept: "Basic Statistics & Aggregations", skillId: "statistics" },
    ],
    resources: [
      { title: "Pandas User Guide", provider: "pandas.pydata.org", type: "Documentation", url: "https://pandas.pydata.org/docs/user_guide/index.html", free: true },
      { title: "Kaggle Pandas & Data Cleaning Micro-Course", provider: "Kaggle Learn", type: "Interactive Platform", url: "https://www.kaggle.com/learn/pandas", free: true },
    ],
  },
  statistics: {
    domain: "Data Science",
    industryDemandScore: 89,
    baseHoursPerLevel: 14,
    prerequisites: [{ concept: "High School Algebra & Calculus Basics" }],
    resources: [
      { title: "Seeing Theory: Visual Probability & Statistics", provider: "Brown University", type: "Interactive Platform", url: "https://seeing-theory.brown.edu/", free: true },
      { title: "StatQuest with Josh Starmer", provider: "YouTube", type: "YouTube Course", url: "https://www.youtube.com/@statquest", free: true },
    ],
  },
  "data-viz": {
    domain: "Data Science",
    industryDemandScore: 87,
    baseHoursPerLevel: 10,
    prerequisites: [
      { concept: "SQL Aggregations & Grouping", skillId: "sql" },
      { concept: "Data Cleaning & Tidy Tables", skillId: "pandas-numpy" },
    ],
    resources: [
      { title: "Microsoft Power BI Learning Path", provider: "Microsoft Learn", type: "Official Guide", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi", free: true },
      { title: "Storytelling with Data", provider: "Cole Nussbaumer Knaflic", type: "Book", url: "https://www.storytellingwithdata.com/", free: false },
    ],
  },
  "ml-dl": {
    domain: "Machine Learning",
    industryDemandScore: 93,
    baseHoursPerLevel: 20,
    prerequisites: [
      { concept: "Python Programming", skillId: "python" },
      { concept: "Linear Algebra & Applied Statistics", skillId: "statistics" },
      { concept: "Pandas & Feature Engineering", skillId: "pandas-numpy" },
    ],
    resources: [
      { title: "Machine Learning Specialization", provider: "DeepLearning.AI / Coursera", type: "YouTube Course", url: "https://www.deeplearning.ai/", free: true },
      { title: "Scikit-Learn User Guide", provider: "scikit-learn.org", type: "Documentation", url: "https://scikit-learn.org/stable/user_guide.html", free: true },
    ],
  },
  "llm-integration": {
    domain: "Machine Learning",
    industryDemandScore: 95,
    baseHoursPerLevel: 12,
    prerequisites: [
      { concept: "REST APIs & JSON Schemas", skillId: "node-express" },
      { concept: "Prompt Injection & Security Basics", skillId: "security-basics" },
    ],
    resources: [
      { title: "Google Gemini API Structured Output Guide", provider: "ai.google.dev", type: "Official Guide", url: "https://ai.google.dev/gemini-api/docs/structured-output", free: true },
      { title: "AI Engineer Roadmap", provider: "roadmap.sh", type: "Learning Roadmap", url: "https://roadmap.sh/ai-engineer", free: true },
    ],
  },
  testing: {
    domain: "Web Development",
    industryDemandScore: 86,
    baseHoursPerLevel: 10,
    prerequisites: [
      { concept: "TypeScript or Python Functions", skillId: "ts-js" },
    ],
    resources: [
      { title: "Vitest & Testing Library Guides", provider: "testing-library.com", type: "Documentation", url: "https://testing-library.com/docs/", free: true },
      { title: "Playwright End-to-End Testing Docs", provider: "playwright.dev", type: "Official Guide", url: "https://playwright.dev/docs/intro", free: true },
    ],
  },
  "git-ci": {
    domain: "Cloud & DevOps",
    industryDemandScore: 91,
    baseHoursPerLevel: 8,
    prerequisites: [{ concept: "Command Line Basics" }],
    resources: [
      { title: "Learn Git Branching Interactive", provider: "learngitbranching.js.org", type: "Interactive Platform", url: "https://learngitbranching.js.org/", free: true },
      { title: "GitHub Actions Quickstart", provider: "docs.github.com", type: "Documentation", url: "https://docs.github.com/en/actions/quickstart", free: true },
    ],
  },
  "mobile-dev": {
    domain: "Mobile Development",
    industryDemandScore: 86,
    baseHoursPerLevel: 16,
    prerequisites: [
      { concept: "TypeScript / Kotlin / Dart Fundamentals", skillId: "ts-js" },
      { concept: "REST API Consumption", skillId: "node-express" },
    ],
    resources: [
      { title: "Android Kotlin Basics Compose", provider: "developer.android.com", type: "Official Guide", url: "https://developer.android.com/courses/android-basics-compose/course", free: true },
      { title: "Flutter Official Documentation", provider: "docs.flutter.dev", type: "Documentation", url: "https://docs.flutter.dev/", free: true },
    ],
  },
};

export const PRACTICE_PROBLEM_BANK: PracticeProblem[] = [
  {
    id: "prob-lc-176",
    platform: "LeetCode",
    problemId: "LC #176",
    title: "Second Highest Salary (SQL Subqueries & NULL handling)",
    difficulty: "Medium",
    topic: "SQL Window Functions & Subqueries",
    skillTag: "sql",
    reason: "Builds fluency with SQL ranking and edge-case NULL handling frequently tested in backend & analyst rounds.",
    url: "https://leetcode.com/problems/second-highest-salary/",
  },
  {
    id: "prob-lc-185",
    platform: "LeetCode",
    problemId: "LC #185",
    title: "Department Top Three Salaries",
    difficulty: "Hard",
    topic: "SQL DENSE_RANK & Joins",
    skillTag: "sql",
    reason: "Combines multi-table JOINs with DENSE_RANK window partitioning.",
    url: "https://leetcode.com/problems/department-top-three-salaries/",
  },
  {
    id: "prob-lc-146",
    platform: "LeetCode",
    problemId: "LC #146",
    title: "LRU Cache",
    difficulty: "Medium",
    topic: "Hash Map + Doubly Linked List / Caching",
    skillTag: "system-design",
    reason: "Core caching primitive behind Redis and high-throughput backend systems.",
    url: "https://leetcode.com/problems/lru-cache/",
  },
  {
    id: "prob-lc-207",
    platform: "LeetCode",
    problemId: "LC #207",
    title: "Course Schedule (Topological Sort)",
    difficulty: "Medium",
    topic: "Graphs & Dependency Resolution",
    skillTag: "dsa",
    reason: "Directly strengthens DAG traversal and prerequisite scheduling logic.",
    url: "https://leetcode.com/problems/course-schedule/",
  },
  {
    id: "prob-cc-flow016",
    platform: "CodeChef",
    problemId: "CC FLOW016",
    title: "GCD and LCM Modular Arithmetic",
    difficulty: "Easy",
    topic: "Number Theory & Algorithmic Complexity",
    skillTag: "dsa",
    reason: "Reinforces Euclidean time complexity and integer overflow safeguards.",
    url: "https://www.codechef.com/problems/FLOW016",
  },
  {
    id: "prob-hr-weather",
    platform: "HackerRank",
    problemId: "HR SQL-AGG-12",
    title: "Weather Observation Station 18–20",
    difficulty: "Medium",
    topic: "SQL Aggregations & Median Queries",
    skillTag: "sql",
    reason: "Sharpens analytical SQL fluency on percentile and distance calculations.",
    url: "https://www.hackerrank.com/domains/sql",
  },
  {
    id: "prob-cf-1352c",
    platform: "Codeforces",
    problemId: "CF 1352C",
    title: "K-th Not Divisible by n",
    difficulty: "Medium",
    topic: "Binary Search & Math Reasoning",
    skillTag: "python",
    reason: "Improves mathematical formulation and O(1) / O(log N) problem solving.",
    url: "https://codeforces.com/problemset/problem/1352/C",
  },
  {
    id: "prob-pe-12",
    platform: "Project Euler",
    problemId: "PE #12",
    title: "Highly Divisible Triangular Number",
    difficulty: "Medium",
    topic: "Number Theory & Optimization",
    skillTag: "statistics",
    reason: "Trains algorithmic optimization in Python/C++ before brute-force timeouts.",
    url: "https://projecteuler.net/problem=12",
  },
  {
    id: "prob-lc-20",
    platform: "LeetCode",
    problemId: "LC #20",
    title: "Valid Parentheses & Parser State",
    difficulty: "Easy",
    topic: "Stacks & Input Validation",
    skillTag: "node-express",
    reason: "Builds parser state discipline useful for JSON/AST and API validation.",
    url: "https://leetcode.com/problems/valid-parentheses/",
  },
  {
    id: "prob-hr-sec",
    platform: "HackerRank",
    problemId: "HR REGEX-VAL",
    title: "Input Sanitization & Token Parsing",
    difficulty: "Easy",
    topic: "Security & Defensive Parsing",
    skillTag: "security-basics",
    reason: "Practises strict allowlist validation before persistence or HTML rendering.",
    url: "https://www.hackerrank.com/domains/regex",
  },
];

export const PROJECT_RECOMMENDATION_BANK: ProjectRecommendation[] = [
  {
    id: "proj-fe-beginner",
    title: "Accessible Developer Portfolio & Project Case Study Hub",
    difficulty: "Beginner",
    domain: "Web Development",
    requiredSkills: ["HTML", "CSS", "JavaScript", "WCAG Accessibility"],
    estimatedHours: 14,
    resumeImpact: "Demonstrates semantic markup, responsive breakpoints, and Lighthouse 95+ accessibility.",
    portfolioImpact: "Anchor personal site linking live deployments and architecture write-ups.",
  },
  {
    id: "proj-fe-inter",
    title: "E-Commerce Storefront UI with Cart State & Search Filters",
    difficulty: "Intermediate",
    domain: "Web Development",
    requiredSkills: ["React", "TypeScript", "Tailwind CSS", "Vitest"],
    estimatedHours: 24,
    resumeImpact: "Proves complex client state management, URL query syncing, and component unit tests.",
    portfolioImpact: "Strong product UI showcase for React & Frontend Developer screens.",
  },
  {
    id: "proj-fe-adv",
    title: "Full SaaS Analytics Dashboard with Role Guards & CI",
    difficulty: "Advanced",
    domain: "Web Development",
    requiredSkills: ["React", "TypeScript", "TanStack Query", "Playwright", "CI/CD"],
    estimatedHours: 36,
    resumeImpact: "Highlights production engineering: lazy routes, optimistic updates, E2E tests, and bundle budgets.",
    portfolioImpact: "Standout capstone proving senior-level frontend architecture.",
  },
  {
    id: "proj-be-beginner",
    title: "Typed REST API with Zod Validation & PostgreSQL Migrations",
    difficulty: "Beginner",
    domain: "Backend Development",
    requiredSkills: ["Node.js", "Express", "SQL", "Zod"],
    estimatedHours: 16,
    resumeImpact: "Demonstrates parameterized SQL queries, normalized tables, and structured error envelopes.",
    portfolioImpact: "Clean OpenAPI-documented repository with Postman/Swagger examples.",
  },
  {
    id: "proj-be-inter",
    title: "JWT + RBAC Auth Service with Rate Limiting & Docker Compose",
    difficulty: "Intermediate",
    domain: "Backend Development",
    requiredSkills: ["Authentication", "OWASP Security", "Docker", "PostgreSQL"],
    estimatedHours: 26,
    resumeImpact: "Directly addresses auth, security headers, sliding-window rate limits, and containerization.",
    portfolioImpact: "Production-ready microservice template recruiters can run in one command.",
  },
  {
    id: "proj-be-adv",
    title: "Distributed Job Queue & Webhook Delivery System",
    difficulty: "Advanced",
    domain: "Backend Development",
    requiredSkills: ["System Design", "Redis", "Docker", "Automated Testing"],
    estimatedHours: 40,
    resumeImpact: "Showcases idempotency keys, exponential backoff retries, and dead-letter queues.",
    portfolioImpact: "System-design talking point for SDE-1 / Backend interviews.",
  },
  {
    id: "proj-ds-inter",
    title: "Cohort Retention & Funnel Analytics Pipeline (SQL + Power BI)",
    difficulty: "Intermediate",
    domain: "Data Science",
    requiredSkills: ["SQL", "Pandas", "Statistics", "Data Visualization"],
    estimatedHours: 22,
    resumeImpact: "Quantifies funnel drop-offs and A/B test significance with reproducible notebooks.",
    portfolioImpact: "Executive-grade interactive dashboard paired with SQL window scripts.",
  },
  {
    id: "proj-ml-adv",
    title: "End-to-End Churn Predictor & Grounded LLM Evaluator",
    difficulty: "Advanced",
    domain: "Machine Learning",
    requiredSkills: ["Python", "Machine Learning", "Model Evaluation", "Docker"],
    estimatedHours: 34,
    resumeImpact: "Proves offline/online metric discipline, drift checks, and containerized inference.",
    portfolioImpact: "Complete ML + AI systems repository with evaluation benchmarks.",
  },
];

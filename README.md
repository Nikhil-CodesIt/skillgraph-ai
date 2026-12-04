# SkillGraph AI

**SkillGraph AI** helps college students, fresh graduates, and career switchers identify exactly which technical skills they lack for a target career—using transparent weighted scoring, explainable AI resume feedback, live GitHub repository analysis, and phased learning roadmaps.

## Target Personas

1. **Third-Year CS Student (Aarav Sharma)** — Exploring Data Analyst vs. Full-Stack Web Developer tracks before summer internships; needs clarity on which coursework gaps matter most.
2. **Fresher Graduate (Ananya Iyer)** — Has generic capstone projects on her resume and wants evidence-backed feedback on missing keywords, testing, and TypeScript rigor.
3. **Career Switcher (Rohan Kulkarni)** — Transitioning from manufacturing operations (Excel/Power BI) into Data Analytics with a 14-hour/week study budget.

## Feature Status Matrix (Honesty Policy)

| Feature | Real / Simulated | Backend Needed | Status |
|---|---|---|---|
| Auth shell, demo personas & role guards (`Student`, `Mentor`, `Admin`) | Simulated | `httpOnly` cookie session & JWT endpoints | Ready for Backend |
| Multi-step onboarding & DPDP consent capture | Simulated | Persistent profile & consent audit table | Ready for Backend |
| Explainable skill-gap weighted scoring engine | **Real** | None for calculation; DB to persist snapshots | Complete |
| Personalized learning roadmap & progress tracking | Hybrid | Persistent roadmap step progress table | Ready for Backend |
| Career Explorer (ESCO / O*NET seed catalog) | Simulated | Admin-curated taxonomy database | Ready for Backend |
| Resume Analyzer (Google Gemini server-side proxy) | **Real** | Active on `/api/v1/resume/analyze` (`GEMINI_API_KEY`) | Complete |
| Grounded AI Career Assistant (Google Gemini) | **Real** | Active on `/api/v1/career-assistant` | Complete |
| GitHub Public Profile & Repo Analyzer | **Real** | Active on `/api/v1/github/profile/:username` | Complete |
| LeetCode & CodeChef Stats Adapter | Simulated | Licensed API or verified user-submitted store | Ready for Backend |
| Internships & Fresher Jobs Feed (search/filter/pagination) | Simulated | Job aggregator adapter webhook | Ready for Backend |
| Export My Data (JSON) & Delete Account flow | Hybrid | Server-side cascade deletion & audit archive | Ready for Backend |
| English & Hindi (`i18n`) UI switch + Light/Dark design tokens | **Real** | None | Complete |

## Folder Structure

```text
server.ts                 # Express server + Vite middleware + /api/v1/* Gemini & GitHub proxies
src/
  app/                    # Zustand store (in-memory session) & TanStack Query providers
  components/             # Reusable UI primitives, charts, route guards, layouts
  config/                 # Environment config & feature flags
  data/                   # ESCO/O*NET skill taxonomy & Feature Status Matrix
  hooks/                  # TanStack Query hooks & online connectivity detection
  mocks/                  # MSW v2 handlers & realistic demo fixtures
  pages/                  # Lazy-loaded route screens (MVP, Phase 2, Phase 3, 403/404/500)
  schemas/                # Zod schemas (single source of truth)
  services/               # Typed API client, interfaces, and interchangeable domain services
  tests/                  # Vitest unit, contract, and React Testing Library component tests
  types/                  # Strict TypeScript domain models & Result<T, E>
  utils/                  # Skill-gap scoring engine, logger, EN/HI i18n dictionary
docs/                     # ADRs, Mermaid diagrams, OpenAPI 3 spec, ERD, RBAC, Taxonomy license
```

## Setup & Scripts

```bash
npm install
npm run dev       # Starts Express + Vite dev server on http://localhost:3000
npm run lint      # Strict TypeScript typecheck (noUncheckedIndexedAccess, noImplicitOverride)
npm test          # Runs Vitest unit, contract, and component tests
npm run build     # Builds production client bundle into dist/
```

## Known Limitations & Next Steps

- **Binary PDF/DOCX Parsing**: The current frontend supports `.txt`/`.md` extraction and plain-text resume pasting directly; `.pdf`/`.docx` binary uploads display an architectural note pointing to the documented backend parser + ClamAV malware scan pipeline (`docs/ARCHITECTURE.md`).
- **In-Memory Session**: Auth tokens and profile edits live in memory during the session (no `localStorage` tokens) until connected to PostgreSQL/Firestore with `httpOnly; Secure; SameSite` cookies.

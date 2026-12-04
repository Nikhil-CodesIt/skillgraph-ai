# Architecture, User Flows, ADRs & Security Design

## 1. System Context Diagram

```mermaid
flowchart LR
  Student["Student / Mentor Browser (React 19 SPA)"] -->|HTTPS / JSON| Express["SkillGraph Express Gateway (/api/v1)"]
  Express -->|Server-side @google/genai| Gemini["Google Gemini API (gemini-4-hydrogen)"]
  Express -->|Server-side REST + Optional Token| GitHub["GitHub Public REST API"]
  Express -.->|Future Persistent Store| DB[("PostgreSQL / Firestore")]
  Express -.->|Future Malware Scan + PDF/DOCX Parser| Parser["Document Extraction Worker"]
```

## 2. User Flow Diagrams

### Flow A: Onboarding -> Skill Gap -> Roadmap

```mermaid
flowchart TD
  Start["Landing / Sign Up"] --> Auth["Auth Shell (In-Memory Session)"]
  Auth --> Step1["Step 1: Target Career & Study Budget"]
  Step1 --> Step2["Step 2: Rate Skills (0 to 4)"]
  Step2 --> Step3["Step 3: DPDP Consent & EN/HI Locale"]
  Step3 --> Score["Deterministic Skill Gap Engine"]
  Score --> Explain["Explainability Table + Fairness Check"]
  Explain --> Roadmap["Phased Learning Roadmap"]
  Roadmap --> Track["Mark Milestones In Progress / Completed"]
```

### Flow B: Resume Upload -> Analysis -> Suggestions

```mermaid
flowchart TD
  Upload["Upload .txt/.md/.pdf/.docx or Paste Text"] --> Validate["Validate Extension, Size <= 5MB, Filename"]
  Validate --> Consent{"Explicit DPDP AI Consent Checked?"}
  Consent -- No --> Block["Block Submission & Prompt Consent"]
  Consent -- Yes --> Server["POST /api/v1/resume/analyze"]
  Server --> Sanitize["Wrap Text in untrusted_resume_document XML"]
  Sanitize --> Gemini["Gemini 4 Hydrogen (Structured JSON Schema)"]
  Gemini --> Render["Display Score, Disclaimer & Evidence-Anchored Suggestions"]
```

## 3. Auth Sequence Diagram (Production Target)

```mermaid
sequenceDiagram
  actor User
  participant SPA as React SPA
  participant API as Express /api/v1
  participant DB as User Store

  User->>SPA: Submit email & password
  SPA->>API: POST /api/v1/auth/login
  API->>DB: Verify Argon2/scrypt hash
  DB-->>API: User + Role (student/mentor/admin)
  API-->>SPA: Set-Cookie: sg_session (HttpOnly; Secure; SameSite=Strict)
  SPA->>API: GET /api/v1/profile (cookie attached automatically)
  API-->>SPA: 200 Profile JSON
```

## 4. Architecture Decision Records (ADRs)

- **ADR-001 (Vite + React 19 + Strict TypeScript)**: Fast SPA bundling with `react-router-dom` `React.lazy()` code splitting per route and `strict + noUncheckedIndexedAccess + noImplicitOverride` to catch nullability bugs at compile time.
- **ADR-002 (TanStack Query + Zustand Split)**: Server-derived queries and optimistic mutations live in TanStack Query; small UI/session state (in-memory user, theme, locale, toasts) lives in Zustand so server caches and UI preferences stay cleanly separated.
- **ADR-003 (Zod as Single Source of Truth)**: All domain types are inferred from Zod schemas (`z.infer`) and validated both on form submission (React Hook Form) and on API client responses.
- **ADR-004 (Express Server-Side Proxy for Gemini & GitHub)**: Keeps `GEMINI_API_KEY` and optional `GITHUB_TOKEN` strictly on the server, enforces per-IP rate limiting, validates inputs with Zod, and mitigates SSRF and prompt injection.
- **ADR-005 (Interchangeable Interface-Based Services + MSW)**: Domain interfaces (`src/services/interfaces.ts`) allow swapping simulated/MSW adapters with real HTTP endpoints via feature flags without refactoring UI components.

## 5. Skill Gap Scoring Formula & Fairness Invariant

Per skill $i$ in target career $C$:

$$\text{gap}_i = \max(0, \text{targetLevel}_i - \text{currentLevel}_i)$$

$$\text{earned}_i = \text{importance}_i \times \min(\text{currentLevel}_i, \text{targetLevel}_i), \quad \text{possible}_i = \text{importance}_i \times \text{targetLevel}_i$$

$$\text{matchPercentage} = \text{round}\left(\frac{\sum_i \text{earned}_i}{\sum_i \text{possible}_i} \times 100\right)$$

**Fairness Rule:** `computeSkillGapAnalysis(studentSkills, career)` does not accept `name`, `gender`, `collegeTier`, or `location` parameters.

## 6. AI Safeguards & Resume Parsing Pipeline

1. **Untrusted Input Isolation**: Resume text is enclosed inside `<untrusted_resume_document>...</untrusted_resume_document>` and system instructions explicitly ignore embedded prompt instructions.
2. **Traceability**: Every AI payload records `promptVersion` (`resume-analyzer-v1.2`), `source: "real"`, and `"AI-generated. Verify before acting."`.
3. **Production Parsing Pipeline**: Client uploads binary PDF/DOCX → Express multipart limit (5 MB) → Malware scan (ClamAV) → Isolated worker (`pdf-parse` / `mammoth`) extracts plain text → PII scrubber (optional) → Gemini structured JSON → Zod validation.

## 7. Security, DPDP Privacy & DevOps Notes

- **No Tokens in `localStorage`**: Session state stays in memory in preview; production architecture specifies `HttpOnly; Secure; SameSite=Strict` cookies with CSRF origin checks.
- **DPDP Act 2023 Readiness**: Purpose-limited collection, explicit consent checkbox prior to AI resume processing, JSON data export (`Export My Data`), and full session erasure (`Delete My Account`).
- **Backup & Disaster Recovery (Future Backend)**: Daily automated PostgreSQL snapshots with 30-day point-in-time recovery (PITR), encrypted object storage for temporary resume uploads with 24-hour lifecycle expiration, and rollback via immutable container tags.

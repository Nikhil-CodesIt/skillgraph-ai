# Role & Permission Matrix (RBAC)

| Capability / Route | Student | Mentor | Admin |
|---|---|---|---|
| View Landing, Auth, Legal & Error pages | Yes | Yes | Yes |
| Complete Onboarding & Edit Own Skills | Yes | Yes | Yes |
| Run Skill Gap & Roadmap Generator (Own Profile) | Yes | Yes | Yes |
| Run AI Resume Analyzer (with Consent) | Yes | Yes | Yes |
| Export Own Data / Delete Own Account | Yes | Yes | Yes |
| Access `/app/mentor` Cohort Readiness Console | **403 Denied** | **Yes** | **Yes** |
| Curate Career Taxonomy & Weights (Backend Phase) | No | Read-Only | **Yes** |
| View Audit Logs & Rate-Limit Telemetry (Backend Phase) | No | No | **Yes** |

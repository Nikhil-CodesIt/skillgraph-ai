# Database Entity-Relationship Diagram (Production Target)

```mermaid
erDiagram
  USERS ||--o| STUDENT_PROFILES : owns
  USERS ||--o{ CONSENT_RECORDS : records
  STUDENT_PROFILES ||--o{ STUDENT_SKILLS : tracks
  SKILLS ||--o{ STUDENT_SKILLS : references
  CAREERS ||--o{ CAREER_SKILLS : requires
  SKILLS ||--o{ CAREER_SKILLS : belongs_to
  STUDENT_PROFILES ||--o{ RESUMES : uploads
  RESUMES ||--o| RESUME_ANALYSES : produces
  STUDENT_PROFILES ||--o{ ROADMAPS : follows
  ROADMAPS ||--o{ ROADMAP_STEPS : contains
  USERS ||--o{ NOTIFICATIONS : receives

  USERS {
    uuid id PK
    varchar email UK
    varchar password_hash
    varchar full_name
    enum role
    boolean email_verified
    timestamp created_at
  }

  STUDENT_PROFILES {
    uuid user_id PK,FK
    varchar target_career_id FK
    varchar headline
    int graduation_year
    int weekly_hours_available
    varchar preferred_language
  }

  CONSENT_RECORDS {
    uuid id PK
    uuid user_id FK
    varchar policy_version
    boolean dpdp_accepted
    boolean ai_resume_accepted
    timestamp recorded_at
  }

  SKILLS {
    varchar id PK
    varchar name
    varchar category
    varchar esco_uri
  }

  STUDENT_SKILLS {
    uuid user_id PK,FK
    varchar skill_id PK,FK
    smallint current_level
    timestamp updated_at
  }

  CAREERS {
    varchar id PK
    varchar title
    varchar category
    varchar onet_code
  }

  CAREER_SKILLS {
    varchar career_id PK,FK
    varchar skill_id PK,FK
    smallint importance
    enum requirement_type
    smallint target_level
  }
```

## Recommended Indexes
- `idx_users_email` UNIQUE on `users(email)`
- `idx_student_skills_user` on `student_skills(user_id)`
- `idx_career_skills_career` on `career_skills(career_id, importance DESC)`
- `idx_notifications_user_unread` on `notifications(user_id, read, created_at DESC)`
- `idx_consent_user_latest` on `consent_records(user_id, recorded_at DESC)`

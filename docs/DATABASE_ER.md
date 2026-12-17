# Database Entity-Relationship (ER) Documentation

All portfolio data is stored in **PostgreSQL 16** using normalized relational tables, UUID primary keys, foreign key constraints, `CHECK` constraints, and targeted indexes.

```mermaid
erDiagram
    ADMIN_ACCOUNTS ||--o{ REFRESH_TOKENS : "owns"
    SKILL_CATEGORIES ||--o{ SKILLS : "categorizes"
    PROJECT_CATEGORIES ||--o{ PROJECTS : "categorizes"
    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : "uses"
    PROJECTS ||--o{ PROJECT_MEDIA : "displays"
    PROJECTS ||--o{ PROJECT_LINKS : "links_to"
    PROJECTS ||--o| PROJECT_CASE_STUDIES : "documented_by"
    PROJECTS ||--o{ ARCHITECTURE_DIAGRAMS : "visualized_by"

    ADMIN_ACCOUNTS {
        uuid id PK
        varchar email UK
        varchar username UK
        varchar full_name
        varchar password_hash
        varchar role
        timestamptz last_login_at
    }

    PERSONAL_PROFILES {
        uuid id PK
        varchar full_name
        varchar professional_title
        varchar subtitle
        text short_intro
        text summary
        text profile_image_url
        varchar email
        varchar location
        varchar availability_status
    }

    PROFESSIONAL_INTERESTS {
        uuid id PK
        varchar label
        text description
        varchar icon_name
        int display_order
        boolean is_published
    }

    ABOUT_DETAILS {
        uuid id PK
        varchar headline
        text journey
        text background
        text areas_of_expertise
        text engineering_interests
        text development_philosophy
        text career_goals
    }

    SKILL_CATEGORIES {
        uuid id PK
        varchar name UK
        varchar slug UK
        int display_order
        boolean is_published
    }

    SKILLS {
        uuid id PK
        uuid category_id FK
        varchar name
        varchar slug UK
        varchar icon_name
        int proficiency_level
        varchar status
        int display_order
        boolean is_published
    }

    EXPERIENCES {
        uuid id PK
        varchar company_name
        varchar job_title
        varchar location
        date start_date
        date end_date
        boolean is_current
        text[] responsibilities
        text[] technologies
        text[] achievements
        boolean is_published
    }

    PROJECT_CATEGORIES {
        uuid id PK
        varchar name UK
        varchar slug UK
        int display_order
    }

    PROJECTS {
        uuid id PK
        uuid category_id FK
        varchar name
        varchar slug UK
        varchar tagline
        text short_description
        text detailed_description
        varchar status
        boolean is_featured
        boolean is_published
        int display_order
        int view_count
    }

    PROJECT_TECHNOLOGIES {
        uuid id PK
        uuid project_id FK
        varchar name
        varchar layer
        varchar icon_name
    }

    PROJECT_MEDIA {
        uuid id PK
        uuid project_id FK
        text media_url
        varchar media_type
        int display_order
    }

    PROJECT_LINKS {
        uuid id PK
        uuid project_id FK
        varchar label
        varchar link_type
        text url
    }

    PROJECT_CASE_STUDIES {
        uuid id PK
        uuid project_id FK
        text overview
        text objectives
        text my_role
        text my_contribution
        text[] features_implemented
        text[] technical_challenges
        text[] solutions_implemented
        text architecture_overview
    }

    ARCHITECTURE_DIAGRAMS {
        uuid id PK
        uuid project_id FK
        varchar title
        varchar diagram_type
        jsonb nodes_json
        jsonb edges_json
        text mermaid_definition
        boolean is_published
    }

    MEDIA_ASSETS {
        uuid id PK
        varchar filename
        text url
        varchar storage_provider
        varchar category
        varchar alt_text
    }

    CONTACT_INQUIRIES {
        uuid id PK
        varchar name
        varchar email
        varchar subject
        text message
        varchar status
    }

    CURRENT_ACTIVITIES {
        uuid id PK
        varchar project_name
        varchar activity_title
        int progress_percentage
        boolean is_active
        boolean is_published
    }

    LEARNING_TOPICS {
        uuid id PK
        varchar topic_name
        varchar learning_status
        int progress_percentage
        jsonb related_resources
        boolean is_published
    }

    DEVELOPMENT_TIMELINE {
        uuid id PK
        varchar title
        varchar milestone_type
        date event_date
        text[] tags
        boolean is_published
    }

    ACTIVITY_LOGS {
        uuid id PK
        varchar service_name
        varchar entity_type
        varchar action
        text summary
        timestamptz created_at
    }

    WEBSITE_SECTIONS {
        uuid id PK
        varchar section_key UK
        varchar title
        boolean is_enabled
        int display_order
    }

    NAVIGATION_ITEMS {
        uuid id PK
        varchar label
        varchar href
        varchar location
        boolean is_enabled
        int display_order
    }

    SEO_METADATA {
        uuid id PK
        varchar page_key UK
        varchar meta_title
        text meta_description
    }

    SITE_SETTINGS {
        uuid id PK
        varchar site_title
        varchar accent_primary
        varchar accent_secondary
        boolean enable_animations
    }

    ANALYTICS_EVENTS {
        uuid id PK
        varchar event_type
        varchar path
        varchar project_slug
        timestamptz created_at
    }
```

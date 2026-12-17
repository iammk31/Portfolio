# System Architecture — Mohit Kumar Personal Developer Portfolio

## 1. Overview

This system is a full-stack, microservices-backed personal developer portfolio and private single-admin Content Management System (CMS) designed for **Mohit Kumar (Full Stack Developer | Software Engineer)**.

It cleanly separates the public showcase experience from the private Admin Dashboard while keeping every public section, project case study, architecture diagram, skill, timeline milestone, SEO tag, navigation link, and theme configuration 100% database-driven.

```mermaid
flowchart TB
    Client["Public Visitor / Admin Browser"] --> Nginx["Nginx Reverse Proxy (:80)"]

    Nginx -->|"/ (SPA)"| Frontend["React + Vite + Tailwind + Framer Motion (:3000)"]
    Nginx -->|"/api/*"| Gateway["API Gateway Service (:4000)"]
    Nginx -->|"/uploads/*"| MediaSvc["Media Service (:4005)"]

    Gateway --> AuthSvc["Auth Service (:4001)"]
    Gateway --> ProfileSvc["Profile Service (:4002)"]
    Gateway --> SkillsSvc["Skills & Experience Service (:4003)"]
    Gateway --> ProjectSvc["Project Service (:4004)"]
    Gateway --> MediaSvc
    Gateway --> ContactSvc["Contact Service (:4006)"]
    Gateway --> LearningSvc["Learning & Activity Service (:4007)"]
    Gateway --> AnalyticsSvc["Analytics & Settings Service (:4008)"]

    AuthSvc & ProfileSvc & SkillsSvc & ProjectSvc & MediaSvc & ContactSvc & LearningSvc & AnalyticsSvc --> PG[("PostgreSQL 16")]
    Gateway & ProfileSvc & SkillsSvc & ProjectSvc & LearningSvc & AnalyticsSvc --> Redis[("Redis 7 Cache")]

    AuthSvc & ProfileSvc & SkillsSvc & ProjectSvc & MediaSvc & ContactSvc & AnalyticsSvc -. "Publish Domain Events" .-> RMQ[("RabbitMQ")]
    RMQ -. "Consume portfolio.events" .-> LearningSvc
```

## 2. Microservices Responsibilities

| Service | Port | Primary Responsibility |
| --- | --- | --- |
| **api-gateway** | `4000` | Single entry point for `/api/v1/*`, rate limiting, CORS, security headers, JWT forwarding, aggregated `/portfolio/bootstrap` & `/admin/dashboard` endpoints, aggregated `/api/docs` OpenAPI specification, aggregated `/health`. |
| **auth-service** | `4001` | Single-role `ADMIN` authentication, bcrypt password verification, JWT access & refresh token lifecycle, Admin account update, logout/token revocation. |
| **profile-service** | `4002` | Personal profile, professional interests, About Me narrative, education history, social media links, and resume management with download tracking. |
| **skills-experience-service** | `4003` | Skill categories, technical skills, professional experience timeline, certifications, and achievements. |
| **project-service** | `4004` | Project categories, projects, multi-layer tech stacks, media galleries, project links, case studies, and interactive architecture / ER diagrams. |
| **media-service** | `4005` | Central Media Library with Multer file upload, Cloudinary support (when credentials are provided) + persistent local object-storage fallback, metadata/alt-text management, and file replacement. |
| **contact-service** | `4006` | Public contact inquiry submission with validation and rate limiting, Admin inquiry inbox (read/reply/archive/notes/delete), publishes `contact.created` events. |
| **learning-activity-service** | `4007` | "What I'm Building Right Now", "Always Learning. Always Building.", development journey timeline, and asynchronous RabbitMQ consumer for system-wide `activity_logs`. |
| **analytics-settings-service** | `4008` | Visitor analytics event tracking and Recharts statistics, homepage section visibility & ordering, header/footer navigation items, SEO metadata, website appearance, and general settings. |

## 3. Caching & Asynchronous Messaging Strategy

- **Redis (`ioredis`)**:
  - Public read endpoints (`/portfolio/bootstrap`, `/projects`, `/projects/:slug`, `/skills`, `/profile`, `/settings/public`) are cached with short-to-medium TTLs (60–300 seconds).
  - Any Admin create, update, reorder, publish, or delete mutation immediately invalidates affected Redis cache keys and the bootstrap cache key (`portfolio:*`).
- **RabbitMQ (`amqplib`)**:
  - Topic exchange `portfolio.events` receives domain events (`project.created`, `skill.updated`, `contact.created`, `admin.login`, `media.uploaded`, etc.).
  - `learning-activity-service` consumes from a durable queue (`portfolio.activity_logs`) and persists structured audit records into `activity_logs` without blocking user-facing API latency.

## 4. Security Architecture

- **Single Admin Role**: `admin_accounts.role` is constrained at the database level (`CHECK (role = 'ADMIN')`). Public registration endpoints do not exist.
- **JWT Verification**: Short-lived access tokens + revocable hashed refresh tokens stored in PostgreSQL.
- **Public vs. Admin Separation**: Public routes strictly filter `is_published = TRUE` and omit private fields (admin emails/hashes, unpublished drafts, contact inquiries, admin notes, activity logs).
- **Gateway & Nginx Hardening**: Helmet security headers, strict CORS, request size limits, and auth/contact rate limiters.

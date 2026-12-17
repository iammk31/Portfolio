# Mohit Kumar — Personal Developer Portfolio & Private Admin CMS

A production-ready personal developer portfolio and private single-admin content management system built with **React.js**, **Tailwind CSS**, **Framer Motion**, **Node.js / Express Microservices**, **PostgreSQL**, **Redis**, **RabbitMQ**, **Nginx**, and **Docker Compose**.

## Key Features

- **Public Portfolio Experience**:
  - Interactive Hero section with mouse-reactive gradient spotlight, animated professional interests, active resume download, and social links.
  - About Me with live verified database counters and Education section.
  - Categorized Technical Skills across 7 engineering categories with search and filtering.
  - Interactive Vertical Experience & Development Journey Timelines.
  - Project Case Study Showcase (`PlanIQ`, `VerifyChain`, `EEMS / ExpenseFlow`, `Recruiter AI`, `GPC`, `Enterprise Operations Suite`, `HRMS`, `CAIN`, `Flygrid-Drone`, `Clinic Management System`) with dedicated `/projects/:slug` pages, layered tech stacks, screenshot lightboxes, and **Interactive Architecture Diagrams**.
  - *"What I'm Building Right Now"* live work tracker and *"Always Learning. Always Building."* exploration cards.
  - Validated Contact Form persisted in PostgreSQL with asynchronous RabbitMQ activity logging.
- **Private Single-Admin Dashboard (`/admin`)**:
  - Strict single `ADMIN` role with JWT access + revocable refresh tokens (no public registration).
  - Full 24-module CMS controlling every public section, homepage section ordering & visibility, media library (Cloudinary + persistent local storage fallback), SEO metadata, website appearance, and visitor analytics (Recharts).
  - Draft preview mode (`/?preview=true`) to inspect unpublished entries before publishing.

## Architecture & Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [Database ER Diagram](docs/DATABASE_ER.md)
- [Service Communication Flows](docs/SERVICE_COMMUNICATION.md)
- [REST API Reference](docs/API_DOCS.md)

## Quick Start with Docker Compose

1. Copy `.env.example` to `.env` and customize secrets & admin credentials:
   ```bash
   cp .env.example .env
   ```
2. Build and launch the complete stack (PostgreSQL, Redis, RabbitMQ, automatic migrations & initial seed, 9 microservices, React frontend, and Nginx):
   ```bash
   docker compose up --build
   ```
3. Open the application:
   - **Public Portfolio**: `http://localhost`
   - **Admin Dashboard**: `http://localhost/admin/login`
   - **API Gateway Health**: `http://localhost/api/v1/health/all`
   - **OpenAPI Spec JSON**: `http://localhost/api/v1/docs.json`
   - **Default Seeded Admin Credentials** (from `.env.example` — change immediately in `.env` or Admin Account):
     - Email / Username: `admin@mohitkumar.dev` / `mohit_admin`
     - Password: `ChangeMe@2026!`

## Development Mode (Hot Reload)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

# REST API Documentation (`/api/v1`)

All endpoints are exposed through the **API Gateway** (`http://localhost:4000/api/v1` directly or `http://localhost/api/v1` via Nginx).
Interactive OpenAPI 3.0 JSON specification is also served at `GET /api/v1/docs.json`.

## Authentication
- Single role: `ADMIN`.
- Admin endpoints require header: `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | Public | Authenticate Admin using email/username & password |
| `POST` | `/auth/refresh` | Public | Exchange refresh token for a new access token |
| `POST` | `/auth/logout` | Admin | Revoke refresh token |
| `GET` | `/auth/me` | Admin | Get current Admin account info |
| `PATCH` | `/auth/account` | Admin | Update Admin name, email, username, or password |

## Portfolio Aggregators
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/portfolio/bootstrap` | Public | Cached aggregated payload of all enabled & published portfolio sections |
| `GET` | `/admin/dashboard` | Admin | Aggregated counts, visitor analytics summary, recent updates, and activity logs |
| `GET` | `/health` | Public | Gateway and downstream microservices health status |

## Profile, About, Education, Social Links & Resumes (`profile-service`)
- `GET /profile`, `PUT /profile` (Admin)
- `GET /profile/interests`, `POST /profile/interests`, `PUT /profile/interests/:id`, `DELETE /profile/interests/:id`, `PATCH /profile/interests/reorder`
- `GET /about`, `PUT /about` (Admin)
- `GET /education`, `POST /education`, `PUT /education/:id`, `DELETE /education/:id`, `PATCH /education/reorder`
- `GET /social-links`, `POST /social-links`, `PUT /social-links/:id`, `DELETE /social-links/:id`, `PATCH /social-links/reorder`
- `GET /resumes`, `GET /resumes/active`, `POST /resumes`, `PUT /resumes/:id`, `DELETE /resumes/:id`, `POST /resumes/:id/download`

## Skills, Experiences, Certifications & Achievements (`skills-experience-service`)
- `GET /skill-categories`, `POST /skill-categories`, `PUT /skill-categories/:id`, `DELETE /skill-categories/:id`, `PATCH /skill-categories/reorder`
- `GET /skills`, `POST /skills`, `PUT /skills/:id`, `DELETE /skills/:id`, `PATCH /skills/reorder`
- `GET /experiences`, `POST /experiences`, `PUT /experiences/:id`, `DELETE /experiences/:id`, `PATCH /experiences/reorder`
- `GET /certifications`, `POST /certifications`, `PUT /certifications/:id`, `DELETE /certifications/:id`, `PATCH /certifications/reorder`
- `GET /achievements`, `POST /achievements`, `PUT /achievements/:id`, `DELETE /achievements/:id`, `PATCH /achievements/reorder`

## Projects, Categories & Architecture Diagrams (`project-service`)
- `GET /project-categories`, `POST /project-categories`, `PUT /project-categories/:id`, `DELETE /project-categories/:id`, `PATCH /project-categories/reorder`
- `GET /projects`, `GET /projects/:slug`, `POST /projects`, `PUT /projects/:id`, `DELETE /projects/:id`, `PATCH /projects/reorder`
- `GET /architecture-diagrams`, `POST /architecture-diagrams`, `PUT /architecture-diagrams/:id`, `DELETE /architecture-diagrams/:id`

## Media Library (`media-service`)
- `GET /media`, `POST /media/upload` (`multipart/form-data`), `PUT /media/:id`, `POST /media/:id/replace`, `DELETE /media/:id`

## Contact Inquiries (`contact-service`)
- `POST /inquiries` (Public)
- `GET /inquiries`, `PATCH /inquiries/:id`, `DELETE /inquiries/:id` (Admin)

## Currently Working On, Learning, Timeline & Activity Logs (`learning-activity-service`)
- `GET /currently-working`, `POST /currently-working`, `PUT /currently-working/:id`, `DELETE /currently-working/:id`, `PATCH /currently-working/reorder`
- `GET /learning`, `POST /learning`, `PUT /learning/:id`, `DELETE /learning/:id`, `PATCH /learning/reorder`
- `GET /timeline`, `POST /timeline`, `PUT /timeline/:id`, `DELETE /timeline/:id`, `PATCH /timeline/reorder`
- `GET /activities` (Admin)

## Analytics, Sections, Navigation, SEO & Settings (`analytics-settings-service`)
- `POST /analytics/track` (Public), `GET /analytics/summary` (Admin)
- `GET /sections`, `PUT /sections/:id`, `PATCH /sections/reorder`
- `GET /navigation`, `POST /navigation`, `PUT /navigation/:id`, `DELETE /navigation/:id`, `PATCH /navigation/reorder`
- `GET /seo`, `PUT /seo/:pageKey`
- `GET /settings`, `PUT /settings`

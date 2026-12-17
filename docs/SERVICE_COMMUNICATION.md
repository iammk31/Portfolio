# Service Communication Diagram & Flows

## 1. Synchronous HTTP & Asynchronous Event Flows

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Public / Admin Client
    participant Nginx as Nginx Proxy
    participant GW as API Gateway
    participant Redis as Redis Cache
    participant Auth as Auth Service
    participant Proj as Project Service
    participant Contact as Contact Service
    participant RMQ as RabbitMQ
    participant Learn as Learning & Activity Service
    participant PG as PostgreSQL

    Note over Browser,PG: Flow A — Public Portfolio Bootstrap (Cache-Aside)
    Browser->>Nginx: GET /api/v1/portfolio/bootstrap
    Nginx->>GW: Proxy request
    GW->>Redis: GET portfolio:bootstrap
    alt Cache Hit
        Redis-->>GW: Cached JSON payload
        GW-->>Browser: 200 OK (X-Cache: HIT)
    else Cache Miss
        GW->>Proj: GET /projects?published=true
        GW->>PG: Parallel internal service calls
        GW->>Redis: SETEX portfolio:bootstrap 120s
        GW-->>Browser: 200 OK (X-Cache: MISS)
    end

    Note over Browser,PG: Flow B — Admin Project Mutation & Async Audit Log
    Browser->>GW: PUT /api/v1/projects/:id (Bearer JWT)
    GW->>Proj: Forward request + verified headers
    Proj->>Auth: (or JWT signature verified with shared secret)
    Proj->>PG: UPDATE projects & case study
    Proj->>Redis: DEL portfolio:bootstrap, portfolio:projects:*
    Proj--)RMQ: Publish "project.updated" to portfolio.events
    Proj-->>Browser: 200 OK
    RMQ--)Learn: Deliver "project.updated"
    Learn->>PG: INSERT INTO activity_logs

    Note over Browser,PG: Flow C — Public Contact Inquiry Submission
    Browser->>GW: POST /api/v1/inquiries
    GW->>Contact: Forward inquiry
    Contact->>PG: INSERT INTO contact_inquiries
    Contact--)RMQ: Publish "contact.created"
    Contact-->>Browser: 201 Created
    RMQ--)Learn: Deliver "contact.created"
    Learn->>PG: INSERT INTO activity_logs
```

## 2. Communication Protocols

| Pattern | Channel | Used By | Purpose |
| --- | --- | --- | --- |
| **HTTP/REST** | Nginx → Gateway → Services | All 9 services | Synchronous CRUD, authentication, file upload, analytics ingestion, dashboard aggregation |
| **Redis Pub/Cache** | TCP `:6379` | Gateway, Profile, Skills, Project, Learning, Analytics | Cache-aside reads + immediate invalidation on Admin writes |
| **AMQP Topic Exchange** | RabbitMQ `:5672` (`portfolio.events`) | All domain services → Learning & Activity Service | Decoupled audit/activity stream (`*.created`, `*.updated`, `*.deleted`, `admin.login`) |

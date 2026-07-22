# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document**
Version 1.0
Production Architecture Blueprint

---

## 1. Executive Summary

This Enterprise Software Architecture Document establishes the official blueprint for the Next-Generation Learning Management System (LMS) and Community Learning Ecosystem. The platform is engineered as a highly scalable, multi-tenant Software-as-a-Service (SaaS) application targeting modern educational institutions, individual creators, and corporate training sectors. 

By leveraging a robust technology stack including Flutter (cross-platform client), NestJS (API Gateway and core backend services), PostgreSQL (relational multi-tenant datastore), and WebRTC/LiveKit (low-latency live streaming), the ecosystem unifies traditional on-demand content consumption with real-time interactive community features and advanced AI proctoring capabilities. This document outlines the architectural paradigms, security controls, module dependencies, and deployment strategies necessary to achieve 99.99% uptime and horizontal scalability.

## 2. Product Vision

The vision is to transition digital education from isolated, passive video consumption into a dynamic, community-driven ecosystem. The platform acts as a unified infrastructure replacing disjointed tools (e.g., Zoom for classes, WhatsApp for chat, Moodle for assignments, and Shopify for sales) with a single, white-labeled, AI-enhanced environment.

## 3. Business Goals

1. **Enterprise Scalability:** Support 10,000+ concurrent live learners per tenant without degradation of video latency or chat message delivery.
2. **Unified Data Silos:** Consolidate student behavior, academic performance, and community engagement into a centralized data warehouse to drive AI predictive analytics.
3. **Seamless Multi-Tenancy:** Enable rapid provisioning of new B2B clients (institutes) with complete data isolation, customized branding, and custom domain routing within 60 seconds.
4. **Global Accessibility:** Ensure cross-platform parity across iOS, Android, Web, macOS, and Windows via a unified Flutter codebase.

## 4. Project Scope

The project encompasses the end-to-end development, deployment, and operational maintenance of:
- **Client Applications:** Flutter-based Student Application, Instructor Portal, and Organization Dashboard.
- **Backend Services:** NestJS-based monolithic microservices handling Authentication, Course Delivery, Community Chat, and Test Engine operations.
- **AI Infrastructure:** Machine learning pipelines for video transcription, text-to-speech tutoring, and anomaly detection (proctoring).
- **Third-Party Integrations:** Payment gateways (Stripe/Razorpay), Live streaming (LiveKit/Zoom), and SMS/Email notification services.

## 5. Functional Requirements

- **Multi-Tenant Operations:** Admins must be able to create, configure, and isolate distinct organizations.
- **Course & Content Delivery:** Support for DRM-protected video streaming, PDF parsing, and dynamic interactive quizzes.
- **Live Interaction:** Sub-second latency video broadcasting with bidirectional audio, chat, and collaborative whiteboards.
- **Community Chat:** Persistent, encrypted 1-on-1 and group messaging with media sharing.
- **Assessment & Proctoring:** Complex test engine supporting multiple question types, negative marking, and real-time AI face/noise detection.

## 6. Non-Functional Requirements (NFRs)

- **Performance:** API response times (95th percentile) must be < 150ms. Live video latency must be < 500ms.
- **Availability:** Target 99.99% uptime leveraging multi-AZ Kubernetes deployments.
- **Security:** AES-256 encryption at rest, TLS 1.3 in transit. Strict RBAC and JWT validation on all API endpoints.
- **Scalability:** System must auto-scale horizontally based on CPU/RAM thresholds via Kubernetes HPA (Horizontal Pod Autoscaler).
- **Compliance:** GDPR, COPPA, and localized data residency compliance.

---

## 7. Technology Decision Matrix

| Domain | Selected Technology | Evaluated Alternatives | Architectural Justification |
|--------|---------------------|------------------------|-----------------------------|
| **Frontend** | Flutter | React Native, Swift/Kotlin | Single codebase compiles to ARM/x86 native code. Superior rendering engine (Impeller/Skia) for complex UI animations. |
| **Backend API** | Node.js (NestJS) | Go, Spring Boot | Event-driven architecture fits real-time socket connections. TypeScript ensures strict typing across the full stack. |
| **Primary DB** | PostgreSQL | MySQL, MongoDB | Advanced indexing (B-Tree, GIN) for search, robust JSONB support for dynamic quiz structures, and strong ACID compliance for financial ledgers. |
| **Caching** | Redis | Memcached | Supports complex data structures (Sets, Sorted Sets for leaderboards) and Pub/Sub for chat message routing. |
| **Realtime** | Socket.IO | Raw WebSockets | Built-in fallback polling, automatic reconnections, and room/namespace support crucial for multi-tenant chat groups. |
| **Live Video** | LiveKit | Zoom SDK, Agora | Open-source WebRTC stack allows custom infrastructure deployment, reducing per-minute costs for massive scale. |

---

## 8. High-Level System Architecture

### 8.1 Architecture Overview
The platform utilizes a Modular Monolith architecture pattern, transitioning toward Microservices. The Flutter client communicates exclusively over HTTPS and WSS (Secure WebSockets) to an NGINX API Gateway, which routes traffic to the NestJS cluster.

### 8.2 Component Diagram

```mermaid
graph TD
    subgraph Client Layer
        Mobile[Flutter iOS/Android]
        Web[Flutter Web]
        Desktop[Flutter Windows/macOS]
    end

    subgraph CDN & Edge
        CF[Cloudflare WAF/CDN]
        S3[AWS S3 / CloudFront]
    end

    subgraph API Gateway
        NGINX[NGINX / Ingress Controller]
    end

    subgraph Backend Services (NestJS)
        AuthSvc[Auth & IAM Service]
        CourseSvc[Course & Content Service]
        TestSvc[Test Engine Service]
        CommSvc[Community & Chat Service]
        TenantSvc[Tenant Manager]
    end

    subgraph Data Persistence
        PG[(PostgreSQL Cluster)]
        Redis[(Redis Cache)]
        ES[(Elasticsearch)]
    end

    Client Layer -->|HTTPS / WSS| CF
    CF --> NGINX
    CF -.->|Static Assets| S3
    NGINX --> AuthSvc
    NGINX --> CourseSvc
    NGINX --> TestSvc
    NGINX --> CommSvc
    NGINX --> TenantSvc

    AuthSvc --> PG
    CourseSvc --> PG
    TestSvc --> PG
    CommSvc --> PG
    TenantSvc --> PG
    
    CourseSvc --> Redis
    CommSvc --> Redis
    CourseSvc --> ES
```

### 8.3 Request Lifecycle
1. **DNS Resolution & Edge:** Client resolves domain via Cloudflare. Static assets (images, PDFs) are served directly from the CDN.
2. **Gateway Routing:** Dynamic API calls hit NGINX.
3. **Authentication:** The Auth Middleware intercepts the request, validates the JWT, and extracts `user_id` and `tenant_id`.
4. **Service Execution:** The request is routed to the specific NestJS module (e.g., CourseModule).
5. **Data Access:** The Repository layer checks Redis for cached objects. On a cache miss, it executes a parameterized query against PostgreSQL.
6. **Response:** Data is serialized via DTOs and returned to the client.

### 8.4 Advantages & Limitations
- **Advantages:** Clear separation of concerns, robust security boundaries, and high performance via caching.
- **Limitations:** Monolithic database can become a bottleneck under extreme write loads.
- **Future Roadmap:** Implement Database Sharding based on `tenant_id` and split services into distinct Kubernetes pods.

---

## 9. Multi-Tenant SaaS Architecture

### 9.1 Architecture Overview
The system employs a **Logical Separation (Shared Database, Shared Schema)** approach. All tenants reside in the same PostgreSQL database, separated strictly by a `tenant_id` foreign key on every table.

### 9.2 Workflow & Sequence Diagram

```mermaid
sequenceDiagram
    participant Admin
    participant SuperAdmin API
    participant DB
    participant Cache

    Admin->>SuperAdmin API: Create Tenant (Name, Domain, Plan)
    SuperAdmin API->>DB: INSERT INTO tenants
    DB-->>SuperAdmin API: tenant_id = UUID
    SuperAdmin API->>DB: INSERT INTO settings (tenant_id, features)
    SuperAdmin API->>Cache: SET tenant_config:UUID
    SuperAdmin API-->>Admin: Tenant Provisioned
```

### 9.3 Security Controls
- **Row-Level Security (RLS):** PostgreSQL RLS policies enforce that users can only read/write rows where `row.tenant_id = current_session.tenant_id`.
- **Application-Level Isolation:** A global NestJS Interceptor automatically injects the `tenant_id` from the JWT into the query context of every TypeORM/Prisma execution.

---

## 10. Authentication & Authorization

### 10.1 Architecture Overview
Stateless JWT (JSON Web Token) architecture combined with short-lived access tokens and long-lived, HttpOnly refresh tokens.

### 10.2 Workflow & Sequence Diagram

```mermaid
sequenceDiagram
    participant App
    participant Auth Controller
    participant JWT Service
    participant DB

    App->>Auth Controller: POST /auth/login {email, password}
    Auth Controller->>DB: Find User by Email
    DB-->>Auth Controller: User Hash
    Auth Controller->>Auth Controller: Bcrypt Compare
    Auth Controller->>JWT Service: Generate Tokens
    JWT Service-->>Auth Controller: Access (15m), Refresh (7d)
    Auth Controller->>DB: Store Refresh Token Hash
    Auth Controller-->>App: Return Access Token, Set-Cookie (Refresh)
```

### 10.3 Key Components
- **Access Token:** Stored in memory on the Flutter client. Contains roles, `user_id`, and `tenant_id`.
- **Refresh Token:** Stored in secure, encrypted storage (Flutter Secure Storage) and as an HttpOnly cookie on Web.
- **OAuth Providers:** Google Sign-in integration using Firebase Auth or direct OAuth 2.0 flows.

---

## 11. RBAC & Permission System

### 11.1 Architecture Overview
Role-Based Access Control (RBAC) combined with Attribute-Based Access Control (ABAC) for granular resource permissions.

### 11.2 Database Tables
- `roles`: id, name, tenant_id
- `permissions`: id, action, resource
- `role_permissions`: role_id, permission_id
- `user_roles`: user_id, role_id

### 11.3 Internal Communication
NestJS Custom Guards (`@Roles('ADMIN')`) intercept route handlers. The guard reads the user's role from the JWT, fetches associated permissions from Redis (or DB fallback), and validates if the user has the required action scope (e.g., `CREATE:COURSE`).
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v2.0**

*Volume 1: System Models & Domain Architecture*

---

## 1. Revision History & Version Control

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0.0 | July 20, 2026 | Enterprise Arch Team | Initial Production Blueprint |
| 2.0.0 | July 20, 2026 | Enterprise Arch Team | Major expansion: C4 Models, DDD, CQRS readiness |

---

## 2. System Architecture (C4 Models)

The architecture is visualized using the C4 model for visualizing software architecture, providing structural context at varying levels of magnification.

### Figure 2.1: C4 Context Diagram
Shows the system in the context of its users and external systems.

```mermaid
C4Context
    title System Context diagram for Next-Gen LMS

    Person(student, "Student", "A user of the learning platform.")
    Person(admin, "Institute Admin", "Manages courses and students.")
    
    System(lms, "LMS Ecosystem", "Allows students to learn, take tests, and communicate.")
    
    System_Ext(livekit, "LiveKit Server", "Handles WebRTC live video streaming.")
    System_Ext(payment, "Payment Gateway", "Processes credit card payments (Stripe/Razorpay).")
    System_Ext(mail, "Notification System", "FCM, Twilio, SES.")

    Rel(student, lms, "Learns, chats, takes tests via")
    Rel(admin, lms, "Manages platform via")
    Rel(lms, livekit, "Streams video using")
    Rel(lms, payment, "Processes transactions via")
    Rel(lms, mail, "Sends alerts using")
```

### Figure 2.2: C4 Container Diagram
Zooms into the LMS ecosystem to show the high-level technical containers.

```mermaid
C4Container
    title Container diagram for LMS Ecosystem

    Person(user, "User", "Student/Admin")
    
    Container_Boundary(c1, "LMS Platform") {
        Container(flutter_app, "Flutter Application", "Dart", "Provides mobile, web, and desktop UI.")
        Container(api_gateway, "API Gateway", "NGINX", "Routes HTTP/WS traffic.")
        Container(backend, "NestJS Backend", "TypeScript", "Core business logic and API endpoints.")
        ContainerDb(db, "PostgreSQL", "Relational Database", "Stores user, course, and tenant data.")
        ContainerDb(redis, "Redis Cache", "In-Memory", "Caches sessions and leaderboards.")
    }

    Rel(user, flutter_app, "Uses")
    Rel(flutter_app, api_gateway, "Makes API calls to", "JSON/HTTPS")
    Rel(api_gateway, backend, "Routes to")
    Rel(backend, db, "Reads from and writes to", "TypeORM/Prisma")
    Rel(backend, redis, "Pub/Sub and Caching", "TCP")
```

### Figure 2.3: C4 Component Diagram
Zooms into the NestJS Backend to show the structural components of the Course Module.

```mermaid
C4Component
    title Component diagram for Course Module (NestJS)

    Container(api_gateway, "API Gateway", "NGINX")
    
    Container_Boundary(backend, "NestJS Backend") {
        Component(course_ctrl, "Course Controller", "NestJS Rest Controller", "Handles incoming course requests.")
        Component(course_svc, "Course Service", "NestJS Provider", "Business logic for course management.")
        Component(course_repo, "Course Repository", "TypeORM", "Data access for courses.")
        Component(event_bus, "Event Bus", "EventEmitter2", "Asynchronous module communication.")
    }
    
    ContainerDb(db, "PostgreSQL", "Database")

    Rel(api_gateway, course_ctrl, "Routes /courses requests")
    Rel(course_ctrl, course_svc, "Calls methods on")
    Rel(course_svc, course_repo, "Reads/Writes via")
    Rel(course_repo, db, "Executes SQL")
    Rel(course_svc, event_bus, "Publishes CourseCreatedEvent")
```

---

## 3. Domain-Driven Design (DDD) Boundaries

### 3.1 Bounded Contexts
The LMS is segmented into distinct Bounded Contexts to isolate domain logic and ensure high cohesion.
- **Identity & Access Context:** User profiles, Authentication, JWT, Roles.
- **Academic Context:** Courses, Modules, Lessons, Progress.
- **Assessment Context:** Tests, Questions, Rubrics, AI Proctoring.
- **Community Context:** Chat, Groups, Channels, Audio Rooms.
- **Billing Context:** Subscriptions, Wallets, Payments, Invoices.

### 3.2 Entity Definitions & Aggregate Roots
Within the Academic Context:
- **Aggregate Root:** `Course`
- **Entities:** `Section`, `Lesson`
- **Value Objects:** `VideoDuration`, `PriceCurrency`
*Engineering Note:* All state changes to a `Lesson` must be routed through the `Course` aggregate root to maintain data consistency.

---

## 4. Architectural Patterns

### 4.1 Service Layer Architecture & Repository Pattern
The system strictly enforces the Repository Pattern. 
- **Controllers** map HTTP requests to DTOs.
- **Services** contain pure business logic, devoid of SQL or database-specific code.
- **Repositories** abstract the database implementation (PostgreSQL via Prisma), allowing the underlying datastore to be swapped without affecting the domain layer.

### 4.2 DTO (Data Transfer Object) Design
DTOs define the exact schema of incoming requests and outgoing responses.
- Incoming DTOs use `class-validator` to enforce strict typing, max lengths, and regex constraints (e.g., `CreateCourseDto`).
- Outgoing DTOs strip sensitive information (like `password_hash` or internal DB IDs) before serialization.

### 4.3 Event Sourcing & CQRS Readiness
- **CQRS (Command Query Responsibility Segregation):** 
  - **Commands (Writes):** Directed to the primary PostgreSQL master node. They update state and emit Domain Events.
  - **Queries (Reads):** Directed to PostgreSQL Read Replicas or Redis caches.
- **Event Sourcing Strategy:** While not fully Event Sourced (to avoid unnecessary complexity in the MVP), critical transactional domains like the **Wallet** and **Test Engine** utilize an Event Sourcing pattern where every transaction (credit/debit or answer selection) is appended to an immutable event log (`transaction_events` table). State is derived by replaying these events.
# CHAPTER 2: SYSTEM AND DATA ARCHITECTURE
**Next-Generation LMS & Community Learning Ecosystem**

---

## 12. Flutter Application Architecture

### 12.1 Architecture Overview
The Flutter application follows the **Clean Architecture** paradigm combined with the **BLoC (Business Logic Component)** state management pattern. This isolates the presentation layer from the business logic and data access layers.

### 12.2 Component Diagram
```mermaid
graph TD
    subgraph Presentation Layer
        UI[Flutter UI Widgets]
        BLoC[BLoC / Cubit]
    end
    
    subgraph Domain Layer
        Entities[Entities / Models]
        UseCases[Use Cases / Interactors]
    end
    
    subgraph Data Layer
        Repo[Repositories]
        API[API Data Source (Dio)]
        LocalDB[Local DB DataSource (Hive/SQLite)]
    end

    UI -->|Events| BLoC
    BLoC -->|State| UI
    BLoC --> UseCases
    UseCases --> Entities
    UseCases --> Repo
    Repo --> API
    Repo --> LocalDB
```

### 12.3 Data Flow & Event Flow
1. User clicks "Join Class".
2. UI triggers `JoinClassEvent` to `LiveClassBloc`.
3. BLoC calls `JoinLiveClassUseCase`.
4. UseCase queries `LiveClassRepository`.
5. Repository checks `LocalDB` for cached connection strings, then calls `API Data Source` if missing.
6. API Source makes a REST call via Dio to the backend.
7. Backend responds; Repository maps JSON to Dart Entity.
8. BLoC emits `LiveClassConnectingState` followed by `LiveClassConnectedState`.
9. UI rebuilds to show the LiveKit Video Player.

### 12.4 Offline Learning & Caching
All video downloads are encrypted and stored via `flutter_secure_storage`. Course meta-data and JSON responses are cached in `Hive` (a fast NoSQL local DB for Flutter) to allow offline navigation.

---

## 13. NestJS Backend Architecture

### 13.1 Architecture Overview
The NestJS backend implements a Domain-Driven Design (DDD) inspired layout. The codebase is organized by feature modules (CourseModule, AuthModule, CommunityModule) rather than technical layers.

### 13.2 Request Lifecycle
```mermaid
sequenceDiagram
    participant Client
    participant Global Middleware
    participant Auth Guard
    participant Controller
    participant Validation Pipe
    participant Service
    participant Repository
    
    Client->>Global Middleware: HTTP POST /courses
    Global Middleware->>Auth Guard: Parse JWT
    Auth Guard->>Controller: req.user attached
    Controller->>Validation Pipe: Check DTO (class-validator)
    Validation Pipe->>Service: Validated Payload
    Service->>Repository: Apply Business Rules & Save
    Repository-->>Service: DB Entity
    Service-->>Controller: DTO Response
    Controller-->>Client: 201 Created JSON
```

### 13.3 Error Handling
A Global Exception Filter catches all unhandled exceptions. It maps standard PostgreSQL error codes (e.g., `23505` unique violation) to semantic HTTP status codes (e.g., `409 Conflict`), stripping stack traces in production to prevent information leakage.

---

## 14. Database Architecture (Complete PostgreSQL Schema)

### 14.1 Architecture Overview
A strictly normalized (3NF) relational database utilizing UUIDs for primary keys to prevent enumeration attacks, and robust foreign keys with `ON DELETE CASCADE` or `RESTRICT` depending on data retention policies.

### 14.2 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    TENANTS ||--o{ USERS : owns
    TENANTS ||--o{ COURSES : offers
    USERS ||--o{ ENROLLMENTS : registers
    COURSES ||--o{ ENROLLMENTS : has
    COURSES ||--o{ SECTIONS : contains
    SECTIONS ||--o{ LESSONS : contains
    LESSONS ||--o{ ATTACHMENTS : has
    USERS ||--o{ PAYMENTS : makes
    COURSES ||--o{ PAYMENTS : triggers
    USERS ||--o{ MESSAGES : sends
    GROUPS ||--o{ MESSAGES : contains

    TENANTS {
        uuid id PK
        string name
        string custom_domain
        jsonb settings
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid tenant_id FK
        string email
        string password_hash
        enum role
        string phone
        timestamp created_at
    }

    COURSES {
        uuid id PK
        uuid tenant_id FK
        uuid instructor_id FK
        string title
        text description
        decimal price
        boolean is_published
    }

    SECTIONS {
        uuid id PK
        uuid course_id FK
        string title
        integer order_index
    }

    LESSONS {
        uuid id PK
        uuid section_id FK
        string title
        string video_url
        integer duration_seconds
        boolean is_free_preview
    }

    ENROLLMENTS {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        decimal progress_percent
        timestamp enrolled_at
    }
```

### 14.3 Indexes & Performance Optimizations
- **B-Tree Indexes:** Applied on `(tenant_id, email)` for fast auth lookups.
- **GIN Indexes:** Applied on `jsonb` settings columns and full-text search columns in the `COURSES` table.
- **Partitioning:** The `MESSAGES` and `LOGS` tables are partitioned by `created_at` (monthly) to handle massive community data ingestion.

---

## 15. Microservice Readiness

### 15.1 Architecture Overview
Currently a modular monolith, the system is designed for future extraction. Modules communicate via standard dependency injection. However, Event Emitters (`@nestjs/event-emitter`) are used instead of direct cross-module method calls (e.g., when a user buys a course, the `PaymentModule` emits an `OrderSuccessEvent`, which the `CourseModule` listens to). This ensures that modules can be cleanly broken into true microservices using RabbitMQ or Kafka in the future.

---

## 16. API Gateway & API Design

### 16.1 Architecture Overview
NGINX acts as the reverse proxy, handling SSL termination, rate limiting (DDoS protection), and routing traffic to the Node.js instances.

### 16.2 REST API Architecture
- **Routes:** Grouped by plural nouns (e.g., `/api/v1/courses`, `/api/v1/users`).
- **DTOs (Data Transfer Objects):** Strictly validated using `class-validator`.
- **Response Format:** Uniform JSend standard.

```json
{
  "status": "success",
  "data": {
    "course": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "title": "Advanced Flutter"
    }
  }
}
```

---

## 17. Redis Caching Strategy

### 17.1 Workflow & Event Flow
Redis is utilized as a distributed cache.
1. **Cache-Aside Pattern:** When querying a course, check Redis `course:{id}`. If null, query DB and set Redis with a TTL of 1 hour.
2. **Invalidation:** When a course is updated, the Service deletes the Redis key.
3. **Leaderboards:** Utilizes Redis Sorted Sets (`ZADD`, `ZREVRANGE`) to calculate gamification leaderboards in real-time O(log(N)) complexity.

---

## 18. Search Architecture

### 18.1 Key Components
Elasticsearch (or OpenSearch) is implemented for course and community message indexing.
- **Workflow:** When a course is created in PostgreSQL, an event syncs the document to an Elasticsearch index.
- **Advantages:** Enables typo-tolerance, fuzzy searching, and complex multi-faceted filtering (e.g., searching for "Flutter" inside a specific category, filtered by price and language).

---

## 19. Notification Architecture

### 19.1 Architecture Overview
Firebase Cloud Messaging (FCM) is used for Push Notifications, Twilio for SMS, and SendGrid/AWS SES for Emails.

### 19.2 Component Diagram
```mermaid
graph LR
    A[Event Triggered] --> B[Notification Service]
    B --> C{Channel Routing}
    C -->|Push| D[FCM]
    C -->|SMS| E[Twilio]
    C -->|Email| F[AWS SES]
    D --> G[User Device]
    E --> G
    F --> G
```

### 19.3 Handling Bounces and Failures
Messages are pushed to an asynchronous BullMQ queue backed by Redis. If an email fails (e.g., rate limit), the queue automatically retries with exponential backoff up to 5 times before logging a permanent failure in the audit log.
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v2.0**

*Volume 2: Data Pipelines, Media Processing & Background Workers*

---

## 5. Event Bus & Queue Architecture

### 5.1 Architecture Overview
To achieve high throughput and decouple heavy processing from the API lifecycle, the LMS uses an Event-Driven Architecture powered by **Redis BullMQ** (for localized job queues) and **Apache Kafka** (for cross-service event streaming).

### 5.2 Event Bus Flow Diagram
```mermaid
sequenceDiagram
    participant API
    participant EventBus
    participant Worker_Video
    participant Worker_Mail
    
    API->>EventBus: Publish `video.uploaded` event
    EventBus-->>API: Ack (Immediate Return to User)
    EventBus->>Worker_Video: Consume `video.uploaded`
    Worker_Video->>Worker_Video: Start HLS Transcoding
    Worker_Video->>EventBus: Publish `video.ready`
    EventBus->>Worker_Mail: Consume `video.ready`
    Worker_Mail->>Worker_Mail: Dispatch Email to Students
```

### 5.3 Background Job Architecture (Cron & Workers)
- **Queue Workers:** Dedicated Kubernetes Pods (Node.js/Python) that do not serve HTTP traffic. They poll BullMQ for jobs like generating certificates, bulk grading exams, or dispatching 10,000+ marketing emails.
- **Cron Jobs:** Scheduled via Kubernetes `CronJob` manifests. Typical cron tasks include nightly database backups, deleting expired AWS S3 presigned URLs, and aggregating daily tenant revenue logs.

---

## 6. Media Processing Pipeline

### 6.1 Video Transcoding & DRM Workflow
Raw video uploads are not served directly to students to prevent bandwidth exhaustion and piracy.

1. **Upload:** Instructor uploads an MP4 directly to an AWS S3 `Raw-Bucket` via a Pre-Signed URL.
2. **Trigger:** S3 triggers an AWS Lambda function which places a transcoding job in AWS MediaConvert.
3. **Transcoding:** MediaConvert transcodes the MP4 into HLS (HTTP Live Streaming) format with adaptive bitrates (1080p, 720p, 480p).
4. **DRM Encryption:** The HLS segments are encrypted using AES-128. The keys are managed by a custom DRM server integrated with the NestJS Auth Service.
5. **Storage Lifecycle:** The HLS files are stored in a `Processed-Bucket`. S3 Lifecycle rules automatically transition the original raw MP4 to AWS Glacier after 30 days for cost optimization.

### 6.2 CDN Optimization
- **Cloudflare / AWS CloudFront:** All processed videos, PDFs, and static assets are distributed via edge nodes globally.
- **Cache Hit Optimization:** URLs are hashed with immutable version IDs to guarantee caching, significantly reducing origin egress costs.

---

## 7. Search Index Pipeline

### 7.1 Architecture Overview
Standard SQL `LIKE` queries are highly inefficient for complex string searching across thousands of courses. The platform leverages an external search engine.

### 7.2 Semantic & Vector Search Architecture
```mermaid
graph LR
    A[New Course Created in DB] --> B[Outbox Pattern Event]
    B --> C[Vector Embedding Service]
    C -->|Generate Embeddings| D[OpenAI / BERT Model]
    D --> E[Store in Vector DB]
    E --> F[(Pinecone / Elasticsearch)]
    
    G[User Searches: 'Python Data Science'] --> H[Embed Query]
    H --> I[Cosine Similarity Search]
    I --> F
    F -->|Return top 10 IDs| J[API Returns Courses]
```
- **Semantic Search:** Users can search for concepts (e.g., "how to build a website") and the engine will return courses titled "Intro to React" by matching meaning rather than exact keywords.

---

## 8. Mobile Sync Engine & Offline Architecture

### 8.1 Offline Synchronization Workflow
The Flutter application uses `Hive` for local persistence to support seamless offline learning.

1. **Download:** User pins a course for offline mode. The app downloads the encrypted video files and a localized JSON snapshot of the course metadata.
2. **Offline Actions:** The user watches videos and takes quizzes completely offline. The app stores these actions in a local `PendingActions` queue.
3. **Conflict Resolution:** When the device regains internet connection, a sync engine runs in an Isolate (background thread).
   - *Strategy:* The server uses **Last-Write-Wins (LWW)** combined with **CRDTs (Conflict-free Replicated Data Types)** for specific counters (like total watch time) to merge the offline data without overwriting progress made on another device (like a web browser).
# CHAPTER 3: STUDENT APP & CORE MODULES
**Next-Generation LMS & Community Learning Ecosystem**

---

## 30. Student Application Architecture

### 30.1 Architecture Overview
The Student App acts as the primary consumption interface. It features dynamic dashboards based on user enrollment states, AI integration for tutoring, and a seamless course marketplace.

### 30.2 Dashboard & Onboarding Workflow
1. **Onboarding:** Post-auth, users are presented with a gamified profile completion wizard.
2. **Dashboard State Machine:**
   - *State A (Unenrolled):* Focuses on Store discovery, trending free webinars, and AI course recommendations based on onboarding tags.
   - *State B (Enrolled):* Shifts focus to the "Continue Learning" widget, upcoming live class schedules, due assignments, and leaderboard positioning.

### 30.3 Offline Learning & Downloads
**Architecture:** When a user downloads a video, the app fetches a signed HLS (HTTP Live Streaming) playlist or AES-128 encrypted MP4 chunks. The decryption key is fetched securely and stored in `flutter_secure_storage`. This ensures complete DRM protection and prevents users from exporting videos to their file system.

---

## 31. Course Module

### 31.1 Architecture & Workflow
The course structure is deeply nested: `Course -> Sections -> Lessons -> Attachments`.
- **Progress Tracking:** Video players trigger WebSockets or batched REST requests every 30 seconds detailing the `last_watched_timestamp`. 
- **Security Control:** Prevents fast-forwarding on mandatory compliance courses using server-side validation.

### 31.2 Component Sequence Diagram
```mermaid
sequenceDiagram
    participant App
    participant Player
    participant Backend
    participant DB

    App->>Backend: Request Video URL
    Backend->>Backend: Generate Signed URL (AWS S3)
    Backend-->>App: Signed URL
    App->>Player: Initialize Stream
    loop Every 10 seconds
        Player->>Backend: Heartbeat (Timestamp=120)
        Backend->>DB: Update Enrollment Progress
    end
```

---

## 32. Live Class Module

### 32.1 Architecture Overview
Integrates seamlessly with LiveKit (open-source WebRTC) to drastically reduce per-minute vendor costs associated with Zoom or Agora, while providing complete control over the UI.

### 32.2 Component Diagram
```mermaid
graph TD
    Client[Flutter Client] -->|Signal (WSS)| LK[LiveKit Server]
    Client -->|Media (UDP/TCP)| LK
    LK -->|Webhooks| API[NestJS Backend]
    API --> DB[PostgreSQL]
```

### 32.3 Features & Event Flow
- **Raise Hand & Polls:** WebRTC data channels are used for instant, low-latency signaling.
- **Attendance:** LiveKit Webhooks (`participant.joined`, `participant.left`) are captured by NestJS to calculate exact attendance duration.
- **Recording:** LiveKit Egress composites the room into an MP4 and uploads directly to AWS S3, triggering an event to attach the recording to the Course Lesson automatically.

---

## 33. Webinar Module

### 33.1 Live vs Simulated Webinars
- **Live Webinars:** Operate identically to Live Classes but with different participant permissions (audio/video disabled for attendees).
- **Simulated Webinars:** The backend simulates a live room. It calculates the offset from the "start time" and instructs the frontend video player to seek to that exact second, disabling scrub bars. A pre-configured JSON script of chat messages is dispatched via Socket.IO at specific intervals to simulate a live audience.

---

## 34. Advanced Test Engine

### 34.1 Architecture Overview
Designed for high-stakes examinations (JEE, NEET). Supports complex architectures including Multiple Choice, Integer Type, Subjective (with Rubric grading), and Diagram-based.

### 34.2 AI Proctoring Flow
```mermaid
flowchart LR
    A[Camera Feed] --> B[Flutter Frame Capture]
    B -->|Upload 1FPS| C[TensorFlow Lite / AWS Rekognition]
    C --> D{Anomaly?}
    D -- Face Missing --> E[Log Violation]
    D -- Multiple Faces --> E
    D -- None --> F[Continue]
    E --> G{Violations > 3?}
    G -- Yes --> H[Terminate Exam & Alert]
```
### 34.3 Security & Optimization
- **State Recovery:** Every answer selection is instantly saved to Redis. If a student's app crashes, they resume at the exact second with all selections preserved.
- **Lockdown:** Flutter Native Channels are used to lock out window switching, block screenshots, and detect external monitor connections.

---

## 35. Community Module (WhatsApp-Like)

### 35.1 Architecture Overview
A real-time, highly concurrent chat ecosystem. Groups users into Channels (read-only announcements), Study Groups, and 1-on-1 connections.

### 35.2 Chat Architecture Flow
```mermaid
sequenceDiagram
    participant UserA
    participant Socket.IO
    participant Redis PubSub
    participant DB Worker
    participant UserB

    UserA->>Socket.IO: Emit 'message' event
    Socket.IO->>Redis PubSub: Publish to channel
    Redis PubSub->>Socket.IO: Subscribe Event
    Socket.IO-->>UserB: Receive 'message' event
    Socket.IO->>DB Worker: Async Queue for Persistence
    DB Worker->>DB: INSERT INTO messages
```

### 35.3 AI Moderation
Before a message reaches Redis PubSub, it passes through a quick heuristic/ML filter to strip profanity and flag abusive content. Flagged messages are hidden and routed to the Admin Dashboard for manual review.
# CHAPTER 4: ADMIN, SUPER ADMIN & AI ARCHITECTURE
**Next-Generation LMS & Community Learning Ecosystem**

---

## 40. Organization Panel Architecture

### 40.1 Architecture Overview
The Organization Panel is the primary interface for Institute owners, Managers, and Instructors. It enforces Strict RBAC limits, ensuring that Instructors only see data relevant to their assigned batches, while Owners see macro-level analytics.

### 40.2 CRM & Marketing Automation Flow
```mermaid
sequenceDiagram
    participant Webhook
    participant CRM Engine
    participant Rules Engine
    participant Comms Gateway

    Webhook->>CRM Engine: Event: cart_abandoned (User X)
    CRM Engine->>Rules Engine: Evaluate Tenant Triggers
    Rules Engine-->>CRM Engine: Action: Send 10% Discount WhatsApp
    CRM Engine->>Comms Gateway: Queue Meta WhatsApp API Call
    Comms Gateway-->>User: Delivery Success
    Comms Gateway->>CRM Engine: Log Delivery & Update ROI
```

### 40.3 Batch & Attendance Management
- **QR Attendance:** Generates a dynamic, time-sensitive (rotating every 5 seconds) QR code using WebSockets. Students scan it via the Flutter app. The app verifies geolocation to prevent proxy attendance.
- **Analytics:** Calculates drop-out predictions utilizing a simple regression model on attendance drops and test scores.

---

## 41. Super Admin Architecture

### 41.1 Tenant Management & Billing Lifecycle
```mermaid
flowchart TD
    A[Organization Subscribes] --> B[Stripe/Razorpay Success]
    B --> C[Webhook to Super Admin Service]
    C --> D[Provision Tenant in PostgreSQL]
    D --> E[Allocate Storage Limits (S3 Bucket Policies)]
    E --> F[Inject Feature Flags into Redis]
    F --> G[Email Credentials to Organization Owner]
```

### 41.2 Monitoring & Logs
The Super Admin dashboard aggregates system health metrics using **Prometheus** (scraping NestJS metrics) and visualizes them on embedded Grafana dashboards. Error logs are aggregated via Winston to Elasticsearch/Kibana (ELK stack).

---

## 42. AI Architecture

### 42.1 Architecture Overview
AI Services are treated as an isolated microservice communicating with the primary backend via gRPC or HTTP to prevent blocking main threads during intensive generation tasks. It leverages OpenAI's APIs and custom fine-tuned models for specific ed-tech tasks.

### 42.2 AI Tutor & Voice Assistant Workflow
1. **Trigger:** Student clicks "Explain Concept" in the app or uses a voice command.
2. **Context Gathering:** Backend fetches the exact video transcript timestamp, user's past performance, and current course metadata.
3. **Prompt Injection:** Constructs a highly specific prompt (e.g., "Explain [Concept] at a 10th-grade level using analogies. The student previously struggled with [Topic].").
4. **Execution:** Streams the response via Server-Sent Events (SSE) to the Flutter app.
5. **TTS:** Converts the response to lifelike audio using ElevenLabs or Google Cloud TTS API.

### 42.3 AI Content Moderation & AI Quiz Generator
- **Quiz Generator:** Uses NLP to extract key terms from video transcripts. Uses LLM to generate distractor options (incorrect answers) that are plausible, generating a quiz JSON schema stored in PostgreSQL.
- **Moderation:** A fast, small, locally hosted LLM (like LLaMA 3 8B) running on GPU instances scans Community Chat text and images for policy violations in real-time.

```mermaid
graph LR
    A[Video Uploaded] --> B[Whisper: Audio to Text]
    B --> C[LLM: Summarize & Extract Concepts]
    C --> D[LLM: Generate MCQs]
    D --> E[Save to Question Bank]
```
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v2.0**

*Volume 3: Advanced Infrastructure, AI Pipelines & Security*

---

## 9. Advanced Deployment & Infrastructure Architecture

### 9.1 Kubernetes Manifests & Helm Charts
The LMS deploys to a managed Kubernetes environment (EKS/GKE). 
- **Helm Charts:** Used to template the deployments. Each tenant does *not* get their own pod; rather, the multi-tenant Node.js pods auto-scale dynamically based on global traffic. 
- **Terraform (IaC):** Entire infrastructure (VPCs, RDS instances, S3 buckets, K8s clusters) is provisioned via HashiCorp Terraform to prevent configuration drift and allow 1-click replication of the environment in different regions.

### 9.2 Multi-Region & Advanced Deployment Strategies
```mermaid
graph TD
    subgraph Route53 / Global DNS
        DNS[Geo-Routing Policy]
    end
    
    subgraph Region: US-East
        US_K8s[Active Cluster]
    end
    
    subgraph Region: EU-Central
        EU_K8s[Active Cluster]
    end

    DNS -->|US Traffic| US_K8s
    DNS -->|EU Traffic| EU_K8s
```
- **Blue-Green Deployment:** Used for major backend schema upgrades. Traffic is shifted via the NGINX Ingress controller from the Blue (Old) environment to the Green (New) environment instantly. If errors spike, it reverts automatically.
- **Canary Deployment:** Used for risky feature rollouts. The Feature Flag system (using Unleash or LaunchDarkly) directs 5% of student traffic to a new version of the API before full rollout.

---

## 10. Security Architecture & Threat Modeling

### 10.1 Zero Trust Architecture
The platform operates on a Zero Trust model. Just because a request originates from within the Kubernetes VPC does not mean it is trusted. Every microservice-to-microservice gRPC or HTTP call requires mutual TLS (mTLS) authentication managed by a service mesh like Istio or Linkerd.

### 10.2 Secrets Management
- **HashiCorp Vault / AWS Secrets Manager:** Hardcoded environment variables are strictly prohibited. Application pods fetch secrets (Database passwords, Stripe API keys) dynamically at runtime via secure injection. 

### 10.3 OWASP Mitigation Strategies
- **SQL Injection:** Mitigated via Prisma ORM parameterized queries.
- **XSS:** Flutter automatically sanitizes inputs, and the backend utilizes `helmet` to set strict Content Security Policies (CSP).
- **CSRF:** Avoided by entirely removing reliance on cookies for API authorization in favor of strict `Authorization: Bearer <JWT>` headers on cross-origin requests.

---

## 11. Advanced AI Pipeline Architecture

### 11.1 AI Recommendation Engine Workflow
```mermaid
sequenceDiagram
    participant Student
    participant Tracking
    participant ML_Pipeline
    participant Redis_Cache
    
    Student->>Tracking: Watch Video X, Fail Quiz Y
    Tracking->>ML_Pipeline: Stream telemetry via Kafka
    ML_Pipeline->>ML_Pipeline: Collaborative Filtering Model
    ML_Pipeline->>Redis_Cache: Update student:recommendations (ZSET)
    Student->>Redis_Cache: Load Dashboard
    Redis_Cache-->>Student: Display Top 3 Recommended Micro-lessons
```

### 11.2 Knowledge Base & Semantic Search
For massive enterprise clients, uploading 1000s of PDF manuals requires intelligent querying.
- The system extracts text from PDFs via AWS Textract.
- Text is chunked and embedded using `text-embedding-ada-002`.
- Stored in a Vector Database (Pinecone).
- Students can ask the AI Chatbot natural language questions, which uses RAG (Retrieval-Augmented Generation) to query the Vector DB, find the exact paragraph in the PDF, and generate a conversational answer with precise citations.

---

## 12. API Design Standards

### 12.1 API Versioning
APIs are versioned at the URI level (`/api/v1/courses`). When breaking changes are introduced, the platform supports both `v1` and `v2` concurrently for 6 months, emitting deprecation warnings via response headers.

### 12.2 SDK & Plugin Architecture
To support third-party developers and large universities, the LMS exposes a structured Public API documented via Swagger (OpenAPI 3.0). 
- **Webhook Architecture:** Tenants can register endpoint URLs to receive HMAC-signed POST requests when events occur (e.g., `student.enrolled`, `payment.failed`), allowing seamless integration into their external CRMs (Salesforce/Zoho).
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v2.0**

*Volume 4: Database Scaling, Observability & Performance*

---

## 13. Database Scaling & Optimization

### 13.1 PostgreSQL Partitioning Strategy
To handle massive throughput in the `community_messages` and `audit_logs` tables, the system uses **Declarative Partitioning**. 
- Tables are partitioned by `RANGE` on the `created_at` timestamp (e.g., one partition per month).
- This drastically reduces B-Tree index size and allows old data to be easily dropped or moved to cold storage without locking the primary table.

### 13.2 Read Replicas & CQRS Implementation
```mermaid
graph LR
    A[NestJS Backend] -->|Writes / Updates| B[(Primary Master DB)]
    A -->|Heavy Reads / Analytics| C[(Read Replica 1)]
    A -->|Dashboards| D[(Read Replica 2)]
    
    B -.->|Asynchronous Replication| C
    B -.->|Asynchronous Replication| D
```
- Complex Admin dashboard aggregations and Reporting Engine exports (CSV/PDF) are strictly routed to Read Replicas to ensure student checkouts and live test submissions are never delayed by database locks.

### 13.3 Redis Cluster Architecture
For high availability, Redis operates in **Cluster Mode** with 3 master nodes and 3 replica nodes. This setup automatically shards the cache keys across nodes, allowing the caching layer to scale horizontally to handle millions of simultaneous operations.

---

## 14. Observability & Telemetry

### 14.1 Architecture Overview
Enterprise platforms require deep visibility into production systems to detect anomalies before they cause outages.

### 14.2 ELK Stack (Logging)
- **Elasticsearch, Logstash, Kibana (ELK):** All application logs are standardized in JSON format. Filebeat runs as a DaemonSet on Kubernetes nodes, forwarding logs to Logstash for processing before storing them in Elasticsearch. Kibana is used by the DevOps team for tracing errors across microservices.

### 14.3 Prometheus & Grafana (Monitoring)
- **Prometheus:** Scrapes metric endpoints every 15 seconds. Key metrics include HTTP 5xx error rates, Active Socket Connections, CPU throttling, and Queue Backlogs.
- **Grafana:** Visualizes Prometheus data. Alerts are configured to ping the on-call engineering team via PagerDuty/Slack if the API error rate exceeds 1% for more than 2 minutes.

### 14.4 OpenTelemetry (Tracing)
OpenTelemetry instruments the Node.js backend to inject trace IDs into every request. This allows visualizing the exact path of a request across the API Gateway, Auth Service, Cache, and Database to identify exactly which component is causing latency.

---

## 15. Cost Estimation & Infrastructure Economics

### 15.1 Variable Cost Modeling
The architecture is designed to scale dynamically, optimizing cloud spend:
- **Compute (EKS/EC2):** Kubernetes HPA scales down pods during low-traffic periods (e.g., midnight in primary regions), reducing compute costs by up to 40%.
- **Live Video (LiveKit):** Self-hosting WebRTC media servers significantly undercuts SaaS providers (like Zoom SDK) at scale, reducing the cost per participant minute by ~70%.
- **Storage:** S3 Intelligent-Tiering automatically moves old raw video files and inactive course assets to infrequent access tiers.

---

## 16. Tenant Onboarding & White-Label Lifecycle

### 16.1 Automated Provisioning Flow
```mermaid
sequenceDiagram
    participant Sales
    participant SuperAdmin
    participant DevOps_Pipeline
    participant DB
    
    Sales->>SuperAdmin: Trigger New Tenant Creation
    SuperAdmin->>DB: Allocate `tenant_id` and Setup Schema Views
    SuperAdmin->>DevOps_Pipeline: Inject White-Label Variables (Logos, Colors)
    DevOps_Pipeline->>DevOps_Pipeline: Compile custom Flutter Web build
    DevOps_Pipeline->>Cloudflare: Map Custom Domain (e.g., learn.institute.com)
    DevOps_Pipeline-->>Sales: Provisioning Complete (60 seconds)
```
- **White-Labeling:** The Flutter app receives its theming data (Primary Color, Font, Logos) dynamically via a config API endpoint during initialization, ensuring zero required code changes to onboard a visually distinct client.
# CHAPTER 5: SECURITY, DEVOPS & FINAL DEPLOYMENT
**Next-Generation LMS & Community Learning Ecosystem**

---

## 50. DevOps & Infrastructure Architecture

### 50.1 Architecture Overview
The deployment is cloud-agnostic but optimized for Kubernetes (K8s). It leverages Docker for containerization, GitHub Actions for CI/CD, and Terraform for Infrastructure as Code (IaC).

### 50.2 Deployment Diagram
```mermaid
graph TD
    subgraph Cloudflare
        WAF[WAF / DDoS Protection]
        CDN[Edge Caching]
    end

    subgraph Kubernetes Cluster (AWS EKS)
        Ingress[NGINX Ingress]
        API_Pods[NestJS API Pods - AutoScaled]
        Worker_Pods[Background Worker Pods - Redis Queue]
    end

    subgraph Managed Services
        RDS[(AWS RDS PostgreSQL Multi-AZ)]
        ElastiCache[(AWS ElastiCache Redis)]
        S3[AWS S3 Object Storage]
    end

    User --> WAF
    WAF --> CDN
    CDN --> Ingress
    Ingress --> API_Pods
    API_Pods --> Worker_Pods
    API_Pods --> RDS
    API_Pods --> ElastiCache
    Worker_Pods --> S3
```

### 50.3 CI/CD Pipeline Flow
1. **Push to `main` branch:** Triggers GitHub Actions.
2. **Lint & Test:** Runs ESLint, Jest unit tests, and Supertest e2e tests.
3. **Build Image:** Compiles NestJS, builds Docker image, and tags with Git SHA.
4. **Security Scan:** Trivy scans the Docker image for CVEs.
5. **Push to Registry:** Image pushed to Amazon ECR.
6. **Deploy:** Updates Kubernetes Deployment manifests and applies via `kubectl`, triggering a rolling update with zero downtime.

---

## 51. Security Architecture

### 51.1 Threat Mitigation Strategies
- **Rate Limiting:** IP-based and User-based rate limiting via Redis to prevent brute-force attacks on Auth and OTP endpoints.
- **Data Encryption:** All sensitive PII (Personally Identifiable Information) is encrypted at rest using AES-256. Database volumes are encrypted via AWS KMS.
- **DRM (Digital Rights Management):** Videos are transcoded into HLS streams utilizing AES-128 encryption. Keys are rotated and delivered over HTTPS directly to the Flutter player memory, preventing illegal downloading.

---

## 52. Monitoring, Logging & Disaster Recovery

### 52.1 Observability Stack
- **Metrics:** Prometheus scrapes `/metrics` endpoints across all Node.js pods. Grafana visualizes memory heap, CPU, and active WebSocket connections.
- **Tracing:** OpenTelemetry traces requests across microservices to identify bottlenecks.
- **Logging:** Winston logs JSON objects pushed via Filebeat to Elasticsearch and visualized on Kibana.

### 52.2 Disaster Recovery (DR)
- **Database Backups:** Automated daily snapshots (Point-in-Time Recovery enabled for 30 days) stored in geo-redundant S3 buckets.
- **Failover Strategy:** RDS operates in a Multi-AZ configuration. In the event of a primary zone failure, a standby replica is automatically promoted within 60 seconds without application reconfiguration.

---

## 53. Performance Benchmarks & Scalability Strategy

- **Target Metric:** 10,000 Concurrent Live Users per Tenant.
- **Strategy:** 
  - Offload live streaming entirely to scalable WebRTC instances (LiveKit Cloud or self-hosted auto-scaling groups).
  - Offload chat to Redis Pub/Sub, separating the WebSocket server pods from the REST API pods.
  - Apply aggressively cached materialized views in PostgreSQL for complex analytical dashboard queries.

---

## 54. Future Roadmap

- **Phase 1 (Month 1-6):** Core LMS, Flutter Multi-Platform release, Basic LiveKit integration, Razorpay integration.
- **Phase 2 (Month 6-12):** Advanced AI Proctoring, Community Modules, Affiliate System.
- **Phase 3 (Month 12-18):** Migration from Modular Monolith to strict Microservices, Global Edge deployments, Custom fine-tuned LLMs for automated subjective grading.

---

**[END OF ENTERPRISE ARCHITECTURE DOCUMENT]**

# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 1: C4 Models, Domain Architecture & Core Strategy*

---

## 1. System Architecture (C4 Models - Fixed)

### 1.1 Context Diagram
```mermaid
flowchart TD
    %% Context Diagram
    Student(["Student"])
    Admin(["Institute Admin"])
    
    LMS["LMS Ecosystem"]
    
    LiveKit["LiveKit Server (External)"]
    Payment["Payment Gateway (Stripe/Razorpay)"]
    Mail["Notification System (FCM/SES)"]

    Student -->|Learns, chats, takes tests| LMS
    Admin -->|Manages platform| LMS
    LMS -->|Streams video via| LiveKit
    LMS -->|Processes transactions via| Payment
    LMS -->|Sends alerts using| Mail
    
    classDef external fill:#999,stroke:#333,stroke-width:2px,color:#fff;
    classDef system fill:#1168bd,stroke:#0b4884,stroke-width:2px,color:#fff;
    classDef person fill:#08427b,stroke:#052e56,stroke-width:2px,color:#fff;
    
    class Student,Admin person;
    class LMS system;
    class LiveKit,Payment,Mail external;
```

### 1.2 Container Diagram
```mermaid
flowchart TD
    User(["User (Student/Admin)"])
    
    subgraph LMS["LMS Platform Boundary"]
        App["Flutter Application (Mobile/Web/Desktop)"]
        API_GW["API Gateway (NGINX)"]
        Backend["NestJS Backend (Core API)"]
        DB[("PostgreSQL (Database)")]
        Cache[("Redis (In-Memory Cache)")]
    end

    User -->|Uses| App
    App -->|JSON/HTTPS| API_GW
    API_GW -->|Routes to| Backend
    Backend -->|Reads/Writes via Prisma| DB
    Backend -->|Pub/Sub & Caching| Cache
    
    classDef container fill:#438dd5,stroke:#3c7fc0,stroke-width:2px,color:#fff;
    class App,API_GW,Backend,DB,Cache container;
```

### 1.3 Component Diagram (Course Module)
```mermaid
flowchart TD
    API_GW["API Gateway (NGINX)"]
    
    subgraph Backend["NestJS Backend"]
        CourseCtrl["Course Controller (HTTP)"]
        CourseSvc["Course Service (Business Logic)"]
        CourseRepo["Course Repository (Data Access)"]
        EventBus["Event Bus (EventEmitter)"]
    end
    
    DB[("PostgreSQL Database")]

    API_GW -->|Routes /courses| CourseCtrl
    CourseCtrl -->|Invokes| CourseSvc
    CourseSvc -->|Reads/Writes via| CourseRepo
    CourseRepo -->|Executes SQL| DB
    CourseSvc -->|Publishes CourseCreatedEvent| EventBus
```

---

## 2. Architecture Decision Records (ADRs)

### ADR 001: Monolith vs. Microservices for MVP
- **Context:** The platform requires rapid iteration and high transactional integrity across domains (e.g., enrolling in a course while processing a payment).
- **Decision:** We adopt a **Modular Monolith** using NestJS, rather than fully distributed microservices.
- **Justification:** Avoids distributed transaction overhead (Sagas/2PC), simplifies initial CI/CD, and ensures strict data consistency. Microservice boundaries are maintained via isolated NestJS Modules.
- **Trade-off:** Global database schema updates may require platform-wide maintenance windows.
- **Mitigation:** Strict bounded contexts and event-driven intra-module communication to allow future extraction.

### ADR 002: NestJS + TypeScript over Go/Rust
- **Context:** Need a scalable backend supporting heavy WebSocket traffic and rapid feature development.
- **Decision:** NestJS (Node.js) with strict TypeScript.
- **Justification:** The ecosystem provides unmatched velocity for full-stack teams (sharing DTOs between Flutter and NestJS). Node's event loop handles massive concurrent WebSocket (chat) connections exceptionally well.
- **Trade-off:** Node.js is single-threaded and struggles with heavy CPU-bound tasks (e.g., video transcoding).
- **Mitigation:** Offload CPU-heavy tasks to specialized queue workers (Python/Go) or external cloud services (AWS MediaConvert).

---

## 3. Capacity Planning & Scalability Calculations

### 3.1 Justification: 10,000 Concurrent Live Users
The claim of supporting 10,000 concurrent live learners per tenant requires explicit capacity planning.

- **WebSocket Connections (Chat/Signaling):** 
  - A single Node.js pod can sustain ~10,000 idle WebSockets utilizing ~500MB RAM. 
  - For 10,000 *active* users sending 1 message/min (166 msgs/sec), Redis Pub/Sub easily handles routing. 
  - **Sizing:** We provision 3x NestJS pods (2 CPU, 4GB RAM each) behind NGINX to distribute the socket connections (approx 3,333 connections/pod), providing a 3x buffer for traffic spikes.
- **Live Video (LiveKit):** 
  - Video is not processed by Node.js. It is offloaded to a LiveKit cluster.
  - A single 16-core LiveKit SFU (Selective Forwarding Unit) instance handles ~1,500 simultaneous subscribers viewing a 720p stream. 
  - **Sizing:** To support 10,000 users, we deploy a LiveKit cluster of 8x `c6a.4xlarge` instances across an AWS Auto Scaling Group.
- **Database Pooling:** 
  - 10k users generating concurrent HTTP reads/writes can exhaust PostgreSQL connections. 
  - **Sizing:** We utilize **PgBouncer** for connection pooling, maintaining 500 persistent DB connections mapped to thousands of lightweight client connections.

### 3.2 SLA & SLO Definitions
- **SLA (Service Level Agreement):** 99.99% Guaranteed Uptime for Core API and Video Streaming.
- **SLO (Service Level Objective):**
  - **Latency:** 95% of REST API reads complete in < 150ms.
  - **Video Delay:** Glass-to-glass latency for live classes remains < 500ms for the 99th percentile globally.
- **Cost Implications:** Maintaining 99.99% requires Multi-AZ RDS deployments, active-active Kubernetes clusters in two regions, and global Route53 failover. This increases infrastructure cost by approximately 45% compared to a single-region setup.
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
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 2: Comprehensive UML & Cloud Infrastructure*

---

## 4. Advanced UML Modeling

### 4.1 Sequence Diagram: Live Class Attendance Lifecycle
This diagram illustrates the precise technical interactions ensuring strict, non-repudiable attendance tracking.

```mermaid
sequenceDiagram
    autonumber
    participant Student App
    participant NGINX Gateway
    participant NestJS API
    participant LiveKit SFU
    participant PostgreSQL
    
    Student App->>NGINX Gateway: POST /live/join {classId}
    NGINX Gateway->>NestJS API: Verify JWT & Enrollment
    NestJS API->>LiveKit SFU: Request Access Token for Room
    LiveKit SFU-->>NestJS API: Token (valid for 2 hrs)
    NestJS API-->>Student App: Return Token & WebRTC WS URL
    
    Student App->>LiveKit SFU: Connect to WSS with Token
    LiveKit SFU->>NestJS API: Webhook: participant.joined
    NestJS API->>PostgreSQL: Log Event: joined_at (Student X)
    
    Student App->>LiveKit SFU: Disconnect (App Closed)
    LiveKit SFU->>NestJS API: Webhook: participant.left
    NestJS API->>PostgreSQL: Log Event: left_at (Student X)
    NestJS API->>PostgreSQL: Calculate total_seconds_attended
```

### 4.2 State Diagram: AI Proctoring Anomaly State Machine
Defines the strict state transitions a student experiences during a high-stakes exam.

```mermaid
stateDiagram-v2
    [*] --> InitializingCamera
    InitializingCamera --> CapturingBaseline : Permissions Granted
    CapturingBaseline --> ActiveExam : Baseline Verified
    
    ActiveExam --> AnalyzingFrame : Every 5 Seconds
    AnalyzingFrame --> ActiveExam : Frame Clean
    
    AnalyzingFrame --> WarningState : Multiple Faces Detected
    AnalyzingFrame --> WarningState : Voice Detected
    AnalyzingFrame --> WarningState : Eye Tracking Diverged
    
    WarningState --> ActiveExam : Frame Returns Clean
    WarningState --> Terminated : Warning Count >= 3
    
    Terminated --> [*] : Exam Blocked & Admin Notified
```

### 4.3 Activity Diagram: Asynchronous Video Transcoding
Shows the parallel activities required to transcode, DRM encrypt, and notify users of a new course video.

```mermaid
flowchart TD
    Start((Start Upload)) --> UploadS3[Upload MP4 to AWS S3 Raw Bucket]
    UploadS3 --> LambdaTrigger[S3 triggers AWS Lambda]
    LambdaTrigger --> MediaConvert[AWS MediaConvert Job Starts]
    
    MediaConvert --> Fork{Parallel Processing}
    Fork --> Transcode720p[Transcode 720p HLS]
    Fork --> Transcode1080p[Transcode 1080p HLS]
    Fork --> ExtractAudio[Extract Audio for Whisper AI]
    
    Transcode720p --> Sync1[DRM Encryption]
    Transcode1080p --> Sync1
    
    ExtractAudio --> Whisper[OpenAI Whisper Transcription]
    Whisper --> DB[Save Captions to DB]
    
    Sync1 --> ProcessedBucket[Save to S3 Processed Bucket]
    ProcessedBucket --> EventBus[Publish 'video.ready' Event]
    EventBus --> FCM[Push Notification to Enrolled Students]
    FCM --> End((Finish))
```

---

## 5. Network Topology & Infrastructure Modeling

### 5.1 Deployment Diagram: AWS Cloud Infrastructure
This deployment diagram illustrates the physical network segmentation ensuring high security and availability.

```mermaid
flowchart TD
    Internet((Internet)) --> WAF[AWS WAF / Shield]
    WAF --> CloudFront[CloudFront CDN]
    CloudFront --> ALB[Application Load Balancer]
    
    subgraph VPC [AWS Virtual Private Cloud]
        subgraph Public Subnet
            ALB
            Bastion[Bastion Host / VPN]
        end
        
        subgraph Private Subnet - App Tier
            EKS_Node1[EKS Worker Node - AZ a]
            EKS_Node2[EKS Worker Node - AZ b]
        end
        
        subgraph Private Subnet - Data Tier
            RDS_Master[(RDS PostgreSQL Master - AZ a)]
            RDS_Replica[(RDS PostgreSQL Replica - AZ b)]
            Elasticache[(ElastiCache Redis Cluster)]
        end
        
        ALB -->|HTTPS| EKS_Node1
        ALB -->|HTTPS| EKS_Node2
        
        EKS_Node1 --> RDS_Master
        EKS_Node2 --> RDS_Master
        EKS_Node1 --> Elasticache
    end
    
    Bastion -.->|SSH/mTLS| EKS_Node1
    RDS_Master -.->|Sync| RDS_Replica
    
    classDef security fill:#f9f,stroke:#333,stroke-width:2px;
    class WAF,Bastion security;
```

### 5.2 Infrastructure Strategy
- **Public Subnet:** Only the Application Load Balancer (ALB) and Bastion host are exposed to the public internet.
- **Private Subnets:** EKS Nodes (Application code) and the Database layer are placed in private subnets with no public IPs. They access the internet via a NAT Gateway.
- **High Availability (Multi-AZ):** EKS nodes and RDS instances are split across Availability Zones (AZ a and AZ b) to survive datacenter-level outages.
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 3: API Contracts & Database Schemas*

---

## 6. API Design & Contracts

To ensure robust mobile-backend communication, strict API contracts are defined using OpenAPI 3.0 standards. All API routes require `Authorization: Bearer <JWT>` except login/registration.

### 6.1 Sample Contract: Create Course (POST `/api/v1/courses`)

**Request Payload (DTO):**
```json
{
  "title": "Advanced Flutter Engineering",
  "description": "Master deep architectural patterns in Flutter.",
  "price": 49.99,
  "currency": "USD",
  "instructorId": "e2f89c4a-1b5e-4e8c-8f92-94b2a8d432b1",
  "isPublished": false
}
```

**Success Response (201 Created):**
```json
{
  "status": "success",
  "message": "Course drafted successfully.",
  "data": {
    "courseId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "slug": "advanced-flutter-engineering",
    "createdAt": "2026-07-20T10:15:30Z"
  }
}
```

### 6.2 API Rate Limiting Strategy
- **Global Limit:** 100 requests per IP per minute (protects against DDoS).
- **Endpoint Specific Limit:** `/api/v1/auth/login` is limited to 5 attempts per 15 minutes per IP to prevent brute-force attacks.
- **Header Injection:** All responses contain `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` to allow the Flutter app to throttle its requests gracefully.

---

## 7. Database Engineering & Migrations

### 7.1 PostgreSQL Schema Design
The schema enforces strong referential integrity. UUIDv4 is used for all Primary Keys to enable safe, distributed record creation without collision.

```sql
-- Core Tenants Table
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    custom_domain VARCHAR(255) UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Core Users Table (Isolated by Tenant)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'STUDENT',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, email) -- Prevents duplicate emails inside the same tenant
);

-- Wallet & Ledger (Event Sourced Architecture)
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- 'CREDIT' or 'DEBIT'
    reference_id UUID, -- Maps to order_id or refund_id
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 7.2 Zero-Downtime Migration Strategy
Executing `ALTER TABLE` commands on a monolithic database holding millions of rows can lock tables and cause downtime.

**Strategy:**
1. **Expand, Migrate, Contract (Parallel Deployments):**
   - *Expand:* Create the new column (`new_column`) in the database.
   - *Deploy:* Deploy backend code that writes to *both* `old_column` and `new_column`, but reads from `old_column`.
   - *Migrate:* Run a background script to backfill `new_column` with data from `old_column` for existing rows in small batches (e.g., `LIMIT 1000`).
   - *Switch:* Deploy backend code that reads and writes exclusively to `new_column`.
   - *Contract:* Drop `old_column` from the database.
2. **Outcome:** A schema upgrade is performed safely on a live system without 503 errors or locking the tables for more than a few milliseconds.
# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 4: Enterprise Operations, Security & STRIDE Threat Modeling*

---

## 8. Enterprise Operations & Playbooks

### 8.1 Disaster Recovery & Backup Matrix
To guarantee 99.99% availability, strict Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) are defined.

| Resource | Backup Method | RPO (Data Loss) | RTO (Downtime) | Retention Policy |
|----------|---------------|-----------------|----------------|------------------|
| **PostgreSQL** | RDS Auto-Snapshots + Continuous WAL | < 5 minutes | < 10 minutes | 35 Days (Active) / 7 Years (Glacier) |
| **Redis** | AOF (Append-Only File) Sync | < 1 second | < 2 minutes | Volatile (No long-term retention) |
| **AWS S3 (Videos)** | Cross-Region Replication (CRR) | < 15 minutes | < 5 minutes | Indefinite (Intelligent Tiering) |

### 8.2 Load Testing Strategy & Benchmarks
Before every major release, load testing is conducted using **k6** to simulate spike traffic.
- **Scenario:** 5,000 users attempting to login and load the dashboard simultaneously (simulating a crash recovery spike).
- **Methodology:** Scripts simulate the exact API lifecycle (Login -> Fetch Cache -> Read DB).
- **Target Thresholds:** 99% of requests must complete without error; max latency < 800ms during the spike.

---

## 9. Security Architecture & Threat Modeling

### 9.1 STRIDE Threat Modeling Analysis
Every module undergoes STRIDE analysis to classify and mitigate security vulnerabilities before code is written.

1. **Spoofing (Identity):** 
   - *Threat:* An attacker intercepts a JWT to impersonate an Admin.
   - *Mitigation:* Tokens are strictly validated using RS256 asymmetric keys. The application binds JWTs to the user's IP/Device fingerprint to detect token theft.
2. **Tampering (Data):**
   - *Threat:* A student modifies the API payload to mark an exam as passed.
   - *Mitigation:* The backend recalculates all scores on the server. DTOs aggressively strip unauthorized fields using `whitelist: true` in NestJS.
3. **Repudiation:**
   - *Threat:* An instructor denies deleting a course.
   - *Mitigation:* A strict, append-only `AuditLogs` table tracks every `DELETE` or `UPDATE` operation with the user's ID, timestamp, and IP.
4. **Information Disclosure:**
   - *Threat:* Cross-tenant data leakage (Student in Tenant A sees Tenant B's courses).
   - *Mitigation:* Prisma Global Middleware automatically injects `WHERE tenant_id = X` into every single query. It is mathematically impossible to fetch cross-tenant data accidentally.
5. **Denial of Service (DoS):**
   - *Threat:* Botnets flood the LiveKit server to crash a class.
   - *Mitigation:* AWS Shield Advanced and Cloudflare WAF block volumetric attacks. Application-level Redis rate-limiting drops excessive requests.
6. **Elevation of Privilege:**
   - *Threat:* A student accesses the Super Admin billing dashboard.
   - *Mitigation:* Role-Based Access Control (RBAC) Decorators enforce authorization at the controller boundary. A `STUDENT` token throws a 403 Forbidden instantly.

### 9.2 Secrets Rotation & IAM
- **Secrets Management:** The platform utilizes **HashiCorp Vault**. Database passwords are automatically rotated every 30 days without human intervention.
- **IAM (Identity and Access Management):** Kubernetes Pods use IAM Roles for Service Accounts (IRSA). A pod processing videos only has permission to write to the specific S3 `processed` bucket, enforcing the Principle of Least Privilege.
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

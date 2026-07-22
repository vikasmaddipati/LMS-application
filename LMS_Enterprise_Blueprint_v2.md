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

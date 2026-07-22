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

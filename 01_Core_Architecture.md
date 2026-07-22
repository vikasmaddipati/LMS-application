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

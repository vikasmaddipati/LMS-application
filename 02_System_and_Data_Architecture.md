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

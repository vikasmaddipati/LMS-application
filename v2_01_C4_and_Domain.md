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

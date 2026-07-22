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

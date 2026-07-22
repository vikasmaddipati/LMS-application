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

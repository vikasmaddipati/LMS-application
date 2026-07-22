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

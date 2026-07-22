# COMPLETE VISUAL ARCHITECTURE & WORKFLOW MASTER DOCUMENT
**Next-Generation LMS & Community Learning Ecosystem**

---

## 1. UX/UI Design & Dashboard Layouts

The user interface of the platform is designed with modern glassmorphism, vibrant colors, and dark mode capabilities to ensure high engagement. Below are the AI-generated layout representations for the primary dashboards.

### 1.1 Student Dashboard Layout

![Student Dashboard UI Design](file:///C:/Users/deeks/.gemini/antigravity/brain/ade4fd42-21ef-4e23-a165-733a0e9a46c3/student_dashboard_1784529337208.png)

**Layout Breakdown:**
- **Sidebar (Left):** Navigation links (Home, Courses, Community, Tests, Settings).
- **Hero Section (Top Center):** "Continue Learning" widget showing the last watched video and a progress bar.
- **Widgets Area (Center):** 
  - Upcoming Live Classes (with direct join links).
  - Gamification (Current streak, badges earned).
- **Interactive Element (Bottom Right):** Floating AI Tutor Chatbot for immediate doubt resolution.

### 1.2 Admin Analytics Dashboard Layout

![Admin Dashboard UI Design](file:///C:/Users/deeks/.gemini/antigravity/brain/ade4fd42-21ef-4e23-a165-733a0e9a46c3/admin_dashboard_1784529349280.png)

**Layout Breakdown:**
- **Sidebar (Left):** Controls for Courses, Users, Tests, Marketing, and Billing.
- **Top Metric Cards:** Total Active Students, Revenue this month, Ongoing Live Classes.
- **Main Charts:** Course sales heatmaps, student dropout analytics during video playback.
- **Action Center:** Alerts for abandoned carts and pending support tickets.

---

## 2. Core Mechanism: How Frontend Connects to Backend & Database

The system relies on a highly decoupled architecture. The Flutter Frontend never speaks directly to the Database. Instead, it routes through the NestJS API Gateway using strict JSON REST protocols and WebSockets.

```mermaid
sequenceDiagram
    participant Flutter Frontend
    participant NestJS API Gateway
    participant Auth Middleware
    participant Database (PostgreSQL)
    participant Redis Cache

    Flutter Frontend->>NestJS API Gateway: 1. HTTP GET /api/courses (with JWT)
    NestJS API Gateway->>Auth Middleware: 2. Validate JWT Token
    Auth Middleware-->>NestJS API Gateway: Token Valid (User ID + Tenant ID)
    NestJS API Gateway->>Redis Cache: 3. Check if Courses Cached for Tenant
    
    alt Cache Hit
        Redis Cache-->>NestJS API Gateway: Return Cached Data
    else Cache Miss
        NestJS API Gateway->>Database (PostgreSQL): 4. SELECT * FROM Courses WHERE tenant_id = 'X'
        Database (PostgreSQL)-->>NestJS API Gateway: Return Course Records
        NestJS API Gateway->>Redis Cache: 5. Store Results for future
    end
    
    NestJS API Gateway-->>Flutter Frontend: 6. Return JSON Course List
    Flutter Frontend->>Flutter Frontend: 7. Parse JSON & Rebuild UI State
```

### Mechanism Explanation:
1. **Frontend Request:** The user clicks a button on the app. The app sends a REST API request (or WebSocket event) to the server.
2. **Gateway & Auth:** The NestJS server intercepts the request. It extracts the JWT token to identify the user and which organization (tenant) they belong to.
3. **Database Execution:** The backend formulates a secure SQL query via the ORM (Prisma/TypeORM). It *always* applies a `WHERE tenant_id = X` filter to prevent data leaks.
4. **Data Return:** The database returns raw rows, NestJS maps them into structured JSON, and sends them back to the Flutter app.
5. **UI Rendering:** The app updates its state (using BLoC or Riverpod) and visually redraws the screen with the new data.

---

## 3. Workflow of Every Feature by Role

### 3.1 The Student Workflow

```mermaid
flowchart TD
    A([App Launch]) --> B[Login/SSO]
    B --> C{Profile Complete?}
    C -- No --> D[Onboarding Questionnaire]
    D --> E[Unlock AI Recommendations]
    C -- Yes --> F[Student Dashboard]
    
    F --> G(Course Marketplace)
    F --> H(Community Hub)
    F --> I(Test Engine)
    
    G --> G1[Preview Course] --> G2[Purchase via Gateway] --> G3[Unlock Content]
    H --> H1[Search Peers] --> H2[Send Connection] --> H3[Start Chat / Video Call]
    I --> I1[Start Mock Test] --> I2[AI Face Proctoring] --> I3[Submit & Get Rank]
```

### 3.2 The Organization (Admin) Workflow

```mermaid
flowchart TD
    A([Admin Login]) --> B[Analytics Dashboard]
    
    B --> C(Course Management)
    B --> D(Marketing Automation)
    B --> E(Student Management)
    
    C --> C1[Upload Video] --> C2[Add DRM & Quizzes] --> C3[Publish Course]
    D --> D1[Set up Abandoned Cart Trigger] --> D2[Auto-send WhatsApp Alert]
    E --> E1[View Student Activity] --> E2[Block/Unblock Device]
```

### 3.3 The Instructor / Teacher Workflow

```mermaid
flowchart TD
    A([Instructor Panel]) --> B[My Classes]
    B --> C[Start Live Session]
    C --> C1[Init LiveKit WebRTC]
    C1 --> C2[Enable Collaborative Whiteboard]
    C2 --> C3[AI Auto-Summary Generator]
    C3 --> C4[Session Ends & Auto-Uploads Recording]
    
    B --> D[Evaluate Assignments]
    D --> D1[Review PDF/Images] --> D2[Assign Rubric Score]
```

### 3.4 The Super Admin (Platform Owner) Workflow

```mermaid
flowchart TD
    A([Super Admin Portal]) --> B(Tenant Management)
    B --> B1[Create New Institute Account]
    B1 --> B2[Allocate Storage & User Limits]
    B2 --> B3[Assign Custom Domain]
    
    A --> C(Global Metrics)
    C --> C1[Monitor Server CPU/RAM]
    C --> C2[Track Total Platform Revenue]
```

---

## 4. Specific Feature Mechanisms

### 4.1 How the AI Proctoring Test Engine Works
When a student takes a high-stakes exam (like JEE/NEET):
1. **Camera Access:** The browser/app requests camera permissions.
2. **Baseline Snapshot:** The system captures the student's face.
3. **Continuous Monitoring:** Every 5 seconds, a frame is sent to an AI service that checks for:
   - Multiple faces in the frame.
   - The student looking away for too long (Eye tracking).
   - Background audio anomalies (Voice detection).
4. **Action:** If an anomaly is detected, the system logs a flag. After 3 flags, the test is automatically paused and the admin is alerted.

### 4.2 How the Simulated Live Webinar Works
1. **Pre-recorded Video:** The admin uploads a standard MP4 file.
2. **Timeline Configuration:** The admin sets up fake "chat messages" to appear at specific timestamps (e.g., at 05:12, User "Rahul" says "This is amazing!").
3. **Student View:** When students join at the scheduled time, the video player disables scrubbing (seeking). The UI shows a live participant counter that artificially fluctuates to simulate a real audience. The pre-configured chats appear in real-time, creating high engagement.

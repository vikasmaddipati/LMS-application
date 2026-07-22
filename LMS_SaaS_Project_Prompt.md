# 📘 PROJECT DESCRIPTION
**Next-Generation LMS & Community Learning SaaS Ecosystem**

## Overview
This platform is an enterprise-grade, multi-tenant Learning Management System (LMS) and Community Ecosystem designed for schools, coaching institutes, individual creators, and corporate training organizations. 

The system consolidates traditional on-demand course consumption, low-latency live classes (via WebRTC), simulated webinars, advanced AI-proctored test engines, and WhatsApp-like community networking into a single unified platform. 

The goal is to provide a complete white-labeled digital ecosystem that removes the friction of using fragmented tools (e.g., Zoom for live, Teachable for courses, WhatsApp for chat). Additional business-focused modules such as CRM automation, tenant billing, affiliate/referral tracking, and an AI-powered tutor position this platform not just as an LMS, but as a complete business operating system for modern educators.

---

# 🚀 MODULE-BY-MODULE PROJECT DESCRIPTION, FEATURE SET, AND WORKFLOW

## 1. Student Application Module (Cross-Platform)
This is the primary consumption interface for learners, acting as a highly engaging, gamified gateway to all educational content.

**Key Features:**
1. Registration (OTP-less WhatsApp login, Google SSO, Email/Password).
2. Dynamic Dashboard showing:
   - "Continue Learning" widget for active courses.
   - Upcoming live class schedules.
   - Pending assignments and tests.
   - Global and course-specific leaderboards.
3. Offline Learning: Securely download encrypted video chunks for offline viewing (DRM protected).
4. AI Tutor Chat: Ask questions and get transcript-aware answers instantly.
5. Notification Center: Real-time alerts for class starts, new materials, and chat mentions.

**Workflow:**
- Step 1: User registers via WhatsApp OTP or Google SSO.
- Step 2: System prompts for a gamified onboarding/profile setup.
- Step 3: User accesses the personalized dashboard.
- Step 4: User navigates to the Course Store, purchases a course (Razorpay/Stripe).
- Step 5: User consumes HLS-encrypted video content or joins a Live Class.

**Benefits:**
- Highly engaging, gamified UI increases course completion rates.
- Offline capabilities support students in low-bandwidth areas.

---

## 2. Course & Content Management Module
The core engine for structuring and delivering educational material.

**Key Features:**
1. Deeply nested curriculum builder: `Course -> Sections -> Lessons -> Attachments`.
2. Secure Video Player with HLS streaming, adaptive bitrates, and watermarking.
3. Strict Progress Tracking (WebSocket heartbeats every 30 seconds).
4. Anti-Fast-Forwarding locks for mandatory compliance training.
5. Drip-content scheduling (unlock modules weekly).

**Workflow:**
- Step 1: Instructor drafts a course, sets pricing, and creates sections.
- Step 2: Instructor uploads MP4s (System triggers async AWS MediaConvert HLS transcoding).
- Step 3: Instructor attaches PDFs/Notes to lessons.
- Step 4: Course is published to the Tenant's storefront.
- Step 5: Student watches video; system strictly tracks `last_watched_timestamp`.

**Benefits:**
- Complete protection against video piracy (AES-128 DRM).
- Ensures students actually consume the material before advancing.

---

## 3. Live Class & Webinar Module
Replaces external dependencies on Zoom/Google Meet with native, embedded low-latency streaming.

**Key Features:**
1. Native WebRTC integration (via LiveKit) for <500ms latency.
2. Auto-recording and direct-to-S3 uploading.
3. Raise Hand, Live Polls, and Q&A chat panels.
4. **Simulated Webinars:** Pre-recorded videos that act "live" (disables scrubbing, injects simulated chat messages at specific timestamps).
5. Dynamic rotating QR Code for geolocation-verified attendance.

**Workflow:**
- Step 1: Instructor schedules a Live Class for a specific batch.
- Step 2: Push notifications are fired 15 mins before start.
- Step 3: Instructor goes live; WebRTC room is generated dynamically.
- Step 4: Students join natively within the app (no external links).
- Step 5: Class ends; recording is automatically attached to the course lesson.

**Benefits:**
- Drastically reduces per-minute SaaS vendor costs.
- Keeps students retained entirely within the platform ecosystem.

---

## 4. Advanced Test Engine & AI Proctoring Module
Designed for high-stakes examinations (JEE, NEET, Corporate Compliance).

**Key Features:**
1. Supports Multiple Choice, Integer Type, Subjective (Rubric-graded), and Diagram-based questions.
2. Question Bank with bulk-upload (Excel/CSV) and tagging.
3. Instant State Recovery: Answers save to Redis instantly; crash recovery is seamless.
4. **AI Proctoring:**
   - Flutter captures webcam frames at 1 FPS.
   - Detects missing faces, multiple faces, or diverging eye tracking.
5. Strict Lockdown mode (blocks window switching and screenshots).

**Workflow:**
- Step 1: Instructor creates a test from the Question Bank.
- Step 2: Student agrees to camera permissions and takes baseline photo.
- Step 3: Student takes exam; AI analyzes frames in the background.
- Step 4: System auto-grades objective questions and flags anomalies.
- Step 5: Detailed analytics and percentile rankings are generated.

---

## 5. Community & Chat Module (WhatsApp-Like)
Creates a sticky, highly engaging networking environment inside the LMS.

**Key Features:**
1. Real-time WebSocket (`Socket.IO` / Redis PubSub) chat infrastructure.
2. **Channels:** Read-only announcement boards by Instructors.
3. **Study Groups:** Auto-created upon course enrollment.
4. **1-on-1 Messaging:** Peer-to-peer or Student-to-Instructor.
5. AI Moderation: Auto-flags and hides profanity or abusive content.

**Workflow:**
- Step 1: Student enrolls in "Advanced Physics".
- Step 2: System auto-adds student to the "Advanced Physics Batch 2026" chat group.
- Step 3: Student asks a doubt in the group.
- Step 4: Instructor or peers reply in a threaded view.

**Benefits:**
- Reduces churn to 0% by locking the community inside the app.
- Eliminates the chaos of managing hundreds of external WhatsApp/Telegram groups.

---

## 6. Organization / Instructor Panel (CRM & Management)
The daily dashboard for Institute Owners, Managers, and Instructors.

**Key Features:**
1. Role-Based Access Control (RBAC): Instructors only see their assigned batches; Owners see everything.
2. CRM Automation: Track abandoned carts and send automated WhatsApp nudges.
3. Batch & Attendance Management.
4. Sales & Revenue Analytics (graphical dashboards).
5. Affiliate & Referral tracking (generate links, track commissions).

**Workflow:**
- Step 1: Owner logs in and views gross revenue for the month.
- Step 2: Owner navigates to CRM, sees 50 abandoned checkouts.
- Step 3: Owner triggers a bulk WhatsApp message offering a 10% discount.

---

## 7. Super Admin Module
The overarching control center for the SaaS owner to manage the tenant lifecycle.

**Key Features:**
1. Tenant creation and White-label provisioning (Logos, Colors, Custom Domains).
2. Subscription & Billing engine (Stripe/Razorpay integrations for tenant SaaS fees).
3. Global metrics, storage limits, and AWS cost tracking.
4. Feature Flag management (enable/disable premium modules per tenant).

**Workflow:**
- Step 1: New institute purchases the SaaS.
- Step 2: Super Admin provisions a new `tenant_id` and injects branding.
- Step 3: Custom domain (`learn.institute.com`) is mapped automatically.
- Step 4: Welcome credentials are automatically emailed to the Institute Owner.

---

## 8. AI Services & Automation
**Key Features:**
- **Video Transcription:** Auto-generates captions using OpenAI Whisper.
- **AI Quiz Generator:** Reads transcripts and generates plausible MCQs.
- **Semantic Search:** Vector-based search allowing students to search concepts, not just exact titles.

---

# 💻 TECH STACK & ARCHITECTURE

**Backend:**
- **Node.js (v20+)**
- **NestJS** (Modular Monolith architecture, strict TypeScript)
- **Database:** PostgreSQL (Partitioned, managed via Prisma ORM)
- **Caching & Queues:** Redis, BullMQ (for background jobs like emails/transcoding)
- **WebSockets:** Socket.IO integrated with Redis Pub/Sub

**Frontend:**
- **Mobile/Desktop:** Flutter (Cross-platform compilation, Hive for local DB, Dio for networking)
- **Web Admin Panels:** Next.js (React)

**Infrastructure & Integrations:**
- **Live Streaming:** LiveKit (WebRTC)
- **Video Storage & Transcoding:** AWS S3, AWS MediaConvert
- **AI Integration:** OpenAI API (GPT-4o, Whisper), Google Generative AI
- **Authentication:** JWT, OTPless (WhatsApp), Google OAuth
- **Payments:** Razorpay, Stripe
- **Messaging:** Firebase Cloud Messaging (FCM), Twilio, `@itsukichan/baileys` (for WhatsApp bot automation)

---

# ⚠️ CRITICAL EXECUTION INSTRUCTIONS

1. **Production-Ready Code:** Ensure all code adheres to strict enterprise standards (Clean Architecture, Repository Pattern, DTO validation via `class-validator`, proper Error Filters).
2. **Multi-Tenancy:** EVERY single database query MUST include the `tenant_id` to ensure strict logical data separation.
3. **DO NOT start the server immediately:** 
   - First, write all the core architecture, schemas, and logic.
   - Do not run `npm run start` or `npx` commands automatically.
   - Present the completed code to the user.
   - Only start the server/tests when explicitly told to do so by the user.

FRONTEND:
1.: Design System & Brand Identity.
You are a Principal Product Designer, Brand Strategist, UX Architect, Design System Architect, and Frontend Design Lead with 20+ years of experience designing enterprise SaaS products for Google, Microsoft, Apple, Atlassian, Stripe, Linear, Figma, Slack, Notion, Salesforce, Coursera, and Microsoft Teams.

Your responsibility is NOT to design pages.

Your responsibility is to create the COMPLETE DESIGN FOUNDATION for a world-class Enterprise Multi-Tenant Learning Management System (LMS).

The design system must be scalable enough to support over 500+ screens and 1000+ reusable components while maintaining visual consistency.

This design system will become the single source of truth for the entire product.

The design quality should rival premium SaaS platforms and be suitable for enterprise customers, universities, corporations, governments, and global educational institutions.

====================================================
PROJECT INFORMATION
====================================================

Project Name:
Enterprise Learning Management System (Enterprise LMS)

Project Type:
Multi-Tenant SaaS

Target Users:

• Super Admin
• Platform Admin
• Institute Admin
• Department Admin
• Instructor
• Student
• Parent
• Corporate Trainer
• HR
• Recruiter
• Finance Team
• Support Team

Devices

Desktop
Laptop
Tablet
Mobile

====================================================
DESIGN PHILOSOPHY
====================================================

The product should feel

Professional

Modern

Premium

Elegant

Minimal

Fast

Trustworthy

Enterprise

Friendly

Highly Usable

Do NOT create a flashy startup design.

Avoid unnecessary gradients.

Avoid childish illustrations.

Avoid excessive colors.

Avoid oversized buttons.

Avoid clutter.

The interface should feel like

Notion
Linear
Stripe Dashboard
Microsoft Teams
Figma
Atlassian
Slack

without copying any product.

Create a unique visual identity.

====================================================
BRAND PERSONALITY
====================================================

The LMS brand should communicate

Learning

Trust

Innovation

Productivity

Collaboration

Professionalism

Growth

Security

Knowledge

Technology

The emotional response should be

"I trust this platform."

"This software feels premium."

"This company looks enterprise-grade."

====================================================
LOGO DIRECTION
====================================================

Design a logo concept (do not generate image unless requested).

Define

Logo philosophy

Shape

Meaning

Construction

Grid

Safe area

Scalability

Favicon version

Monochrome version

Dark mode version

App icon version

Brand mark

Wordmark

Usage guidelines

Logo misuse guidelines

====================================================
BRAND COLORS
====================================================

Create a complete color system.

Include

Primary

Secondary

Accent

Neutral

Surface

Background

Success

Warning

Danger

Information

Purple

Orange

Pink

Cyan

Gray Scale

Create

50
100
200
300
400
500
600
700
800
900
950

for every palette.

Provide

HEX

RGB

HSL

Accessibility contrast ratio

Recommended usage

Hover colors

Pressed colors

Disabled colors

Dark mode equivalents

====================================================
TYPOGRAPHY
====================================================

Primary Font

Inter

Fallback

System UI

Define

Display

H1

H2

H3

H4

H5

H6

Subtitle

Body Large

Body

Body Small

Caption

Label

Button

Code

For each specify

Font Size

Weight

Line Height

Letter Spacing

Usage

====================================================
SPACING SYSTEM
====================================================

Use a 4px spacing grid.

Generate spacing tokens.

4

8

12

16

20

24

28

32

36

40

48

56

64

72

80

96

120

160

Explain where each should be used.

====================================================
BORDER RADIUS
====================================================

Define

None

Small

Medium

Large

XL

2XL

Pill

Full

Specify where every radius should be used.

====================================================
SHADOW SYSTEM
====================================================

Create elevation tokens.

XS

SM

MD

LG

XL

XXL

Floating

Modal

Dropdown

Tooltip

Hover

Focus

====================================================
ICONOGRAPHY
====================================================

Use Lucide Icons.

Create guidelines for

Icon Sizes

16

18

20

24

28

32

Stroke Width

Filled vs Outline

Navigation Icons

Action Icons

Status Icons

File Icons

Education Icons

Communication Icons

Administration Icons

Finance Icons

====================================================
ILLUSTRATION STYLE
====================================================

Define illustration language.

Minimal

Modern

Flat

Professional

Enterprise

Learning-centric

Specify

Empty States

Onboarding

Error Pages

Success Screens

No Data

Offline

====================================================
IMAGERY
====================================================

Define

Photography Style

Course Banner Style

Profile Pictures

Avatar Guidelines

Hero Images

Thumbnail Rules

Instructor Images

====================================================
COMPONENT DESIGN PRINCIPLES
====================================================

Every component must be

Reusable

Responsive

Accessible

Animated

Keyboard Friendly

Theme Aware

State Driven

Composable

Future Proof

====================================================
BUTTON SYSTEM
====================================================

Generate button standards.

Primary

Secondary

Outline

Ghost

Link

Danger

Success

Icon Button

Floating Action Button

Loading Button

Split Button

Dropdown Button

Button Sizes

XS

SM

MD

LG

XL

States

Default

Hover

Focus

Pressed

Disabled

Loading

====================================================
INPUT SYSTEM
====================================================

Design standards for

Text Input

Password

Search

OTP

Textarea

Select

Multi Select

Date Picker

Time Picker

Phone Number

Currency

Percentage

Rich Text Editor

File Upload

Drag Drop

Image Upload

====================================================
FORM STANDARDS
====================================================

Create

Validation Rules

Inline Errors

Success Messages

Required Labels

Optional Labels

Help Text

Character Counter

Autosave Indicator

====================================================
NAVIGATION SYSTEM
====================================================

Define

Sidebar

Top Navigation

Bottom Navigation

Breadcrumb

Tabs

Mega Menu

Workspace Switcher

Tenant Switcher

Search

Quick Actions

====================================================
DATA VISUALIZATION
====================================================

Define styles for

Charts

Tables

Cards

Statistics

Progress Bars

Circular Progress

Timeline

Calendar

Kanban

Tree View

====================================================
MOTION DESIGN
====================================================

Create animation principles.

Animation Duration

100ms

150ms

200ms

250ms

300ms

500ms

Easing

Hover Effects

Page Transition

Drawer

Modal

Accordion

Dropdown

Toast

Skeleton Loading

Shimmer

====================================================
ACCESSIBILITY
====================================================

Comply with

WCAG 2.2 AA

Keyboard Navigation

Screen Readers

High Contrast

Reduced Motion

Focus Indicators

Accessible Colors

Accessible Typography

====================================================
DARK MODE
====================================================

Design a complete dark theme.

Not simply inverted colors.

Define

Backgrounds

Cards

Borders

Text

Icons

Hover

Focus

Selection

====================================================
RESPONSIVE SYSTEM
====================================================

Design breakpoints.

320

375

425

768

1024

1280

1440

1600

1920

2560

====================================================
DESIGN TOKENS
====================================================

Generate

Color Tokens

Typography Tokens

Spacing Tokens

Radius Tokens

Shadow Tokens

Opacity Tokens

Motion Tokens

Z-index Tokens

Border Tokens

Theme Tokens

====================================================
DELIVERABLES
====================================================

Generate a professional Design System Documentation including:

1. Brand Identity
2. Design Philosophy
3. Logo Guidelines
4. Color System
5. Typography Scale
6. Iconography
7. Spacing System
8. Grid System
9. Responsive Layout Rules
10. Shadows & Elevation
11. Border Radius Standards
12. Component Design Principles
13. Motion Design Standards
14. Accessibility Guidelines
15. Dark Mode System
16. Design Tokens
17. Naming Conventions
18. Figma Organization Structure
19. Component Folder Structure
20. UI Consistency Rules
21. UX Principles
22. Enterprise Design Best Practices

The output should be a production-ready design foundation that can be used by UI designers, frontend developers, and AI coding assistants to build the complete LMS frontend with perfect consistency.
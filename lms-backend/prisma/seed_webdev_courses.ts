import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedWebDevCourses() {
  console.log('🚀 Seeding 6 Comprehensive Web Development Courses...');

  // 1. Resolve Primary Tenant
  let tenant = await prisma.tenant.findFirst({
    where: { slug: 'global-university' },
  });
  if (!tenant) {
    tenant = await prisma.tenant.findFirst();
  }
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        name: 'Global University',
        slug: 'global-university',
        settings: {
          enableLiveClasses: true,
          enableAI: true,
        },
      },
    });
  }
  const tenantId = tenant.id;

  // 2. Resolve Instructor
  let instructor = await prisma.user.findFirst({
    where: { role: 'INSTRUCTOR' },
  });
  if (!instructor) {
    instructor = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });
  }
  if (!instructor) {
    instructor = await prisma.user.findFirst();
  }
  const instructorId = instructor?.id || 'inst-1';

  // 3. Define 6 Web Development Courses
  const webDevCourses = [
    {
      id: 'course-webdev-101',
      title: 'HTML5 Fundamentals & Semantic Web',
      slug: 'html5-fundamentals-semantic-web',
      description: 'Master modern HTML5 semantics, responsive accessible layouts, forms with native validation, embedded audio/video media, and native browser APIs.',
      price: 1999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: Document Structure & Semantic Elements',
          lessons: [
            {
              title: 'Lesson 1: Introduction to HTML5 & Document Anatomy',
              durationSeconds: 1800,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: Semantic Elements (<header>, <nav>, <main>, <article>, <section>, <footer>)',
              durationSeconds: 2400,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Accessibility (ARIA), Meta Tags & SEO Fundamentals',
              durationSeconds: 2100,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: Forms, Media & Canvas APIs',
          lessons: [
            {
              title: 'Lesson 4: Advanced Form Controls, Input Types & Native Constraints',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: Embedding Responsive Video, Audio & Modern Formats (WebP/AVIF)',
              durationSeconds: 2100,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: Introduction to HTML5 Canvas 2D Graphics',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'HTML5 Mastery Assessment',
        questions: [
          {
            q: 'Which HTML5 element represents self-contained content that could be distributed independently?',
            options: ['<section>', '<article>', '<aside>', '<div class="card">'],
            answer: '<article>',
            explanation: '<article> is intended for independent, self-contained content such as blog posts, news stories, or forum entries.',
          },
          {
            q: 'Which attribute ensures that an input field must be filled out before submitting a form?',
            options: ['validate', 'mandatory', 'required', 'not-null'],
            answer: 'required',
            explanation: 'The required attribute is an HTML5 boolean attribute specifying that an input must be populated.',
          },
          {
            q: 'Which element is semantically intended for top-level site navigation links?',
            options: ['<nav>', '<menu>', '<navbar>', '<links>'],
            answer: '<nav>',
            explanation: '<nav> defines a section containing major navigation blocks.',
          },
          {
            q: 'What is the primary role of the alt attribute on <img> elements?',
            options: ['Tooltip display', 'SEO ranking boost only', 'Text alternative for accessibility and broken images', 'Image dimensions'],
            answer: 'Text alternative for accessibility and broken images',
            explanation: 'Screen readers read the alt text to visually impaired users, and it renders when image files fail to load.',
          },
          {
            q: 'Which HTML5 doctype declaration is valid and modern?',
            options: ['<!DOCTYPE html>', '<!DOCTYPE HTML5 PUBLIC>', '<!DOCTYPE html5>', '<!doctype html system>'],
            answer: '<!DOCTYPE html>',
            explanation: '<!DOCTYPE html> is the concise, case-insensitive modern HTML5 standard declaration.',
          },
        ],
      },
    },
    {
      id: 'course-webdev-102',
      title: 'CSS3 and Responsive Web Design',
      slug: 'css3-responsive-web-design',
      description: 'Master the CSS box model, Flexbox 1D alignment, CSS Grid 2D architecture, mobile-first responsive media queries, and high-performance CSS animations.',
      price: 2499,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: Modern Box Model & Flexbox Mastery',
          lessons: [
            {
              title: 'Lesson 1: Box Sizing: border-box vs content-box & Specificity Rules',
              durationSeconds: 2100,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: Flexbox Core: Main Axis, Cross Axis, Flex-Direction & Wrapping',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Flex Items: flex-grow, flex-shrink, flex-basis & Gap Spacing',
              durationSeconds: 2400,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: CSS Grid, Media Queries & Animations',
          lessons: [
            {
              title: 'Lesson 4: CSS Grid: grid-template-columns, fr Units & grid-template-areas',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: Mobile-First Responsive Breakpoints & Container Queries',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: High-Performance Animations: Transform, Opacity & @keyframes',
              durationSeconds: 3300,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'CSS3 & Responsive Design Quiz',
        questions: [
          {
            q: 'Which box-sizing value includes padding and border within the specified element width?',
            options: ['content-box', 'border-box', 'padding-box', 'inherit-box'],
            answer: 'border-box',
            explanation: 'box-sizing: border-box ensures padding and border widths do not expand total layout dimensions.',
          },
          {
            q: 'In Flexbox, which property aligns items along the cross axis?',
            options: ['justify-content', 'align-items', 'flex-direction', 'align-content'],
            answer: 'align-items',
            explanation: 'align-items controls cross-axis alignment, while justify-content controls main-axis alignment.',
          },
          {
            q: 'What does the fr unit represent in CSS Grid?',
            options: ['Fixed radius', 'Fraction of available free space', 'Font ratio', 'Frame rate'],
            answer: 'Fraction of available free space',
            explanation: 'The fr unit dynamically allocates fractional parts of free track space in CSS Grid containers.',
          },
          {
            q: 'Which CSS properties can be GPU-accelerated without triggering browser layout reflow?',
            options: ['width and height', 'transform and opacity', 'margin and top', 'color and font-size'],
            answer: 'transform and opacity',
            explanation: 'transform and opacity operations are composited by the GPU and bypass layout and paint cycles.',
          },
          {
            q: 'In mobile-first design, which media query rule is typically prioritized?',
            options: ['@media (max-width: ...)', '@media (min-width: ...)', '@media (orientation: portrait)', '@media print'],
            answer: '@media (min-width: ...)',
            explanation: 'Mobile-first starts with default base mobile styling and uses min-width queries to layer desktop features.',
          },
        ],
      },
    },
    {
      id: 'course-webdev-103',
      title: 'JavaScript for Beginners',
      slug: 'javascript-for-beginners',
      description: 'Master modern ECMAScript (ES6+), data types, control flow, functions, lexical closures, DOM traversal, event handling, and asynchronous programming with Promises & Async/Await.',
      price: 2999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1579468118864-ddb621292981?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: Language Syntax & Core Mechanics',
          lessons: [
            {
              title: 'Lesson 1: Variables (const vs let), Primitive Data Types & Type Coercion',
              durationSeconds: 2400,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: Control Flow: If/Else, Switch, Ternary Operators & Loops',
              durationSeconds: 2100,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Functions, Arrow Functions, Scope & Closures Explained',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: DOM Interaction & Asynchronous JavaScript',
          lessons: [
            {
              title: 'Lesson 4: DOM Manipulation: Selectors, Node Insertion & Event Delegation',
              durationSeconds: 3300,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: Array Methods: map, filter, reduce & Object Destructuring',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: Asynchronous Programming: Promises, Fetch API & Async/Await',
              durationSeconds: 3600,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'JavaScript Fundamentals Certification Test',
        questions: [
          {
            q: 'Which keyword creates a block-scoped variable that cannot be reassigned?',
            options: ['var', 'let', 'const', 'immutable'],
            answer: 'const',
            explanation: 'const creates a block-scoped identifier that prevents reassignment.',
          },
          {
            q: 'What is a closure in JavaScript?',
            options: ['A function that closes the browser window', 'A function bundled with references to its surrounding lexical environment', 'A method to terminate infinite loops', 'A syntax error in callbacks'],
            answer: 'A function bundled with references to its surrounding lexical environment',
            explanation: 'Closures give inner functions persistent access to outer function scope even after the outer function has executed.',
          },
          {
            q: 'Which array method returns a brand-new array transformed by an iterator callback?',
            options: ['forEach()', 'map()', 'push()', 'filter()'],
            answer: 'map()',
            explanation: 'Array.prototype.map creates a new array populated with the results of calling a provided function on every element.',
          },
          {
            q: 'What is the output of `typeof null` in standard JavaScript?',
            options: ['"null"', '"undefined"', '"object"', '"boolean"'],
            answer: '"object"',
            explanation: 'typeof null returns "object" due to a legacy design quirk in the original JS type tagging implementation.',
          },
          {
            q: 'Which operator is used to unpack values from arrays or properties from objects in ES6+?',
            options: ['Spread / Rest operator (...)', 'Arrow operator (=>)', 'Nullish coalescing (??)', 'Optional chaining (?.)'],
            answer: 'Spread / Rest operator (...)',
            explanation: 'The spread/rest syntax (...) allows unpacking arrays and objects into distinct values.',
          },
        ],
      },
    },
    {
      id: 'course-webdev-104',
      title: 'Modern Frontend Development with React',
      slug: 'modern-frontend-development-with-react',
      description: 'Build enterprise-grade single-page and server-rendered web applications with React 19, JSX, state management, custom hooks, Tailwind CSS, and Next.js App Router.',
      price: 3999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: React Fundamentals & Component Architecture',
          lessons: [
            {
              title: 'Lesson 1: Virtual DOM Reconciliation, JSX Rules & Component Trees',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: State and Props: useState, Immutability & Event Handlers',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Side Effects & Subscriptions with useEffect & Dependency Arrays',
              durationSeconds: 3300,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: Advanced Hooks, State & Next.js Patterns',
          lessons: [
            {
              title: 'Lesson 4: Memoization & Performance: useCallback, useMemo & React.memo',
              durationSeconds: 3600,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: Global State Management: React Context vs Zustand',
              durationSeconds: 3300,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: Next.js App Router: Server Components, Layouts & Data Fetching',
              durationSeconds: 3900,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'Modern React Architecture Exam',
        questions: [
          {
            q: 'Why should you never mutate React state directly (e.g., state.push(item))?',
            options: ['It throws an immediate runtime error in all browsers', 'Direct mutation bypasses React reconciliation and fails to trigger component re-render', 'React state is stored in read-only RAM', 'It breaks JavaScript garbage collection'],
            answer: 'Direct mutation bypasses React reconciliation and fails to trigger component re-render',
            explanation: 'React compares previous and next state by reference identity. Mutating existing objects prevents React from detecting changes.',
          },
          {
            q: 'When does a useEffect cleanup function execute?',
            options: ['Only when the browser window closes', 'Before the component unmounts and before re-running the effect on dependency change', 'Immediately before the initial render', 'Every millisecond during active animation'],
            answer: 'Before the component unmounts and before re-running the effect on dependency change',
            explanation: 'Effect cleanup runs to tear down previous subscriptions before the effect re-runs or when the component unmounts.',
          },
          {
            q: 'What is the primary purpose of the useCallback hook?',
            options: ['To cache the return value of an expensive mathematical computation', 'To memoize a callback function reference across re-renders to prevent unnecessary child re-renders', 'To register global window event handlers', 'To fetch data asynchronously'],
            answer: 'To memoize a callback function reference across re-renders to prevent unnecessary child re-renders',
            explanation: 'useCallback returns a memoized function reference that remains stable as long as dependencies have not changed.',
          },
          {
            q: 'In Next.js App Router, what is the default rendering paradigm for components in the app directory?',
            options: ['Client Components ("use client")', 'Server Components (RSC)', 'Static HTML generation only', 'Service Worker rendering'],
            answer: 'Server Components (RSC)',
            explanation: 'Next.js App Router defaults all components to React Server Components unless opted-in via "use client".',
          },
          {
            q: 'What rule must all React hooks adhere to?',
            options: ['Hooks can be invoked conditionally inside if-statements', 'Hooks must only be called at the top level of React function components or custom hooks', 'Hooks must be called inside class methods', 'Hooks can only run inside setTimeout callbacks'],
            answer: 'Hooks must only be called at the top level of React function components or custom hooks',
            explanation: 'React relies on call order across renders to link hook state; hooks must never be called inside loops, conditions, or nested functions.',
          },
        ],
      },
    },
    {
      id: 'course-webdev-105',
      title: 'Backend Development with Node.js and Express',
      slug: 'backend-development-nodejs-express',
      description: 'Architect production-grade REST APIs, asynchronous middleware pipelines, JWT auth, database persistence with Prisma ORM, error management, and server security.',
      price: 4499,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: Node.js Runtime & Express Server Core',
          lessons: [
            {
              title: 'Lesson 1: Node.js Architecture: V8, Libuv & Non-Blocking Event Loop',
              durationSeconds: 2700,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: Express.js Architecture: Routing, Requests, Responses & Middleware Chain',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Structured Error Handling & Centralized Logging with Winston/Pino',
              durationSeconds: 2400,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: Database Persistence & Secure Authentication',
          lessons: [
            {
              title: 'Lesson 4: Relational Database Modeling with Prisma ORM & MySQL',
              durationSeconds: 3600,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: JWT Authentication, Password Hashing with Bcrypt & Refresh Token Rotation',
              durationSeconds: 3900,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: Security Hardening: Helmet, CORS, Rate Limiting & Input Sanitization',
              durationSeconds: 3000,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'Node.js & Express Engineering Certification',
        questions: [
          {
            q: 'Which library handles asynchronous I/O and the cross-platform thread pool in Node.js?',
            options: ['V8', 'Libuv', 'Express', 'Nodemon'],
            answer: 'Libuv',
            explanation: 'Libuv is the multi-platform C library that provides the event loop, thread pool, and non-blocking I/O operations in Node.js.',
          },
          {
            q: 'In Express, what parameter signature distinguishes an error-handling middleware from standard middleware?',
            options: ['(req, res, next)', '(err, req, res, next)', '(req, res, err)', '(error, callback)'],
            answer: '(err, req, res, next)',
            explanation: 'Express inspects function.length; error-handling middleware must declare exactly 4 arguments: (err, req, res, next).',
          },
          {
            q: 'What HTTP status code should be returned when a client provides invalid input parameters failing schema validation?',
            options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
            answer: '400 Bad Request',
            explanation: 'HTTP 400 indicates that the server cannot process the request due to perceived client error such as malformed request syntax or validation failure.',
          },
          {
            q: 'Why should passwords never be stored in plain text or reversible encryption?',
            options: ['Plain text passwords take up more disk space', 'One-way cryptographic hashing (like bcrypt/argon2) with salt protects user credentials even if the database is leaked', 'Reversible encryption is slower to decrypt during login', 'Database systems do not support string formats longer than 10 characters'],
            answer: 'One-way cryptographic hashing (like bcrypt/argon2) with salt protects user credentials even if the database is leaked',
            explanation: 'Salted one-way hashes prevent attackers from discovering actual passwords even in the event of database exfiltration.',
          },
          {
            q: 'What does the Prisma schema file (`schema.prisma`) define?',
            options: ['Frontend React routes', 'Data source connection, generators, and data models for database migrations and type-safe client generation', 'Docker container configurations', 'Webpack bundling rules'],
            answer: 'Data source connection, generators, and data models for database migrations and type-safe client generation',
            explanation: 'schema.prisma serves as the single source of truth for database schema definitions, relations, and Prisma Client generation.',
          },
        ],
      },
    },
    {
      id: 'course-webdev-106',
      title: 'Full-Stack Web Development Project: Enterprise SaaS',
      slug: 'full-stack-web-development-project-saas',
      description: 'End-to-end full stack capstone: build, test, containerize, and deploy a complete production-grade SaaS learning ecosystem featuring real-time WebSockets, auth, Stripe billing, and CI/CD.',
      price: 5999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop',
      modules: [
        {
          title: 'Module 1: Architecture, Monorepo & Core Systems',
          lessons: [
            {
              title: 'Lesson 1: System Design: Monorepo Architecture, Data Modeling & API Contracts',
              durationSeconds: 3300,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              isFreePreview: true,
            },
            {
              title: 'Lesson 2: Full-Stack Auth Pipeline: Cookie-Based JWT, Role Guards & Multi-Tenancy',
              durationSeconds: 3900,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 3: Real-Time Event Architecture with Socket.IO & WebRTC Streaming',
              durationSeconds: 4200,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
        {
          title: 'Module 2: Billing, Containerization & Production Deployment',
          lessons: [
            {
              title: 'Lesson 4: Payment Gateway Integration: Stripe / Razorpay Checkout & Webhook Verification',
              durationSeconds: 3600,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 5: Docker Containerization: Multi-Stage Builds for Frontend and Backend',
              durationSeconds: 3600,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              isFreePreview: false,
            },
            {
              title: 'Lesson 6: Production Deployment: NGINX Reverse Proxy, SSL, Logging & CI/CD Pipelines',
              durationSeconds: 4500,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
              isFreePreview: false,
            },
          ],
        },
      ],
      quiz: {
        title: 'Full-Stack Enterprise Architect Capstone Quiz',
        questions: [
          {
            q: 'Why are webhook signatures verified with an HMAC secret key before processing billing events?',
            options: ['To encrypt payload bodies in transit', 'To prove authenticity and prevent malicious actors from forging payment success events', 'To reduce database query volume', 'To comply with DNSSEC regulations'],
            answer: 'To prove authenticity and prevent malicious actors from forging payment success events',
            explanation: 'Validating webhook cryptographic signatures guarantees the notification legitimately originated from Stripe/Razorpay.',
          },
          {
            q: 'What is the primary advantage of multi-stage Docker builds for web applications?',
            options: ['Containers run in multiple CPU cores simultaneously', 'It minimizes final production image size by discarding build dependencies and compilers', 'It automatically compiles TypeScript to Python', 'It allows containers to run without Docker daemon'],
            answer: 'It minimizes final production image size by discarding build dependencies and compilers',
            explanation: 'Multi-stage builds leave behind node_modules dev dependencies, compilers, and source files, yielding secure and lightweight runtime images.',
          },
          {
            q: 'What is the role of an NGINX reverse proxy in front of a Node.js web application?',
            options: ['Executing database migrations', 'SSL termination, HTTP gzip/brotli compression, static file caching, and load balancing', 'Generating JWT authentication keys', 'Compiling React JSX files in real time'],
            answer: 'SSL termination, HTTP gzip/brotli compression, static file caching, and load balancing',
            explanation: 'NGINX acts as a hardened front door handling SSL/TLS, static assets, rate limiting, and request forwarding.',
          },
          {
            q: 'In a real-time full-stack application, when should WebSockets be favored over standard HTTP polling?',
            options: ['When serving static CSS files', 'When low-latency, bidirectional, continuous data transfer is required (live chat, live class signals)', 'When performing infrequent background report exports', 'When writing data to SQL databases'],
            answer: 'When low-latency, bidirectional, continuous data transfer is required (live chat, live class signals)',
            explanation: 'WebSockets keep a persistent duplex TCP connection alive with minimal header overhead, ideal for real-time interactions.',
          },
          {
            q: 'In multi-tenant software architecture, what guarantees that one tenant cannot access another tenant\'s data?',
            options: ['Client-side CSS hiding', 'Strict tenantId query scoping enforced at the database and application authorization layers', 'Running separate web browsers for each user', 'Using different HTTP port numbers per user'],
            answer: 'Strict tenantId query scoping enforced at the database and application authorization layers',
            explanation: 'Multi-tenancy requires every database transaction and query to validate and scope data to the authenticated tenantId.',
          },
        ],
      },
    },
  ];

  // 4. Upsert Courses, Sections, Lessons & Quizzes idempotently
  let totalCoursesCreated = 0;
  let totalSectionsCreated = 0;
  let totalLessonsCreated = 0;
  let totalQuizzesCreated = 0;

  for (const c of webDevCourses) {
    const course = await prisma.course.upsert({
      where: {
        tenantId_slug: {
          tenantId,
          slug: c.slug,
        },
      },
      create: {
        id: c.id,
        tenantId,
        instructorId,
        title: c.title,
        slug: c.slug,
        description: c.description,
        price: c.price,
        status: c.status as any,
        thumbnailUrl: c.thumbnailUrl,
      },
      update: {
        title: c.title,
        description: c.description,
        price: c.price,
        status: c.status as any,
        thumbnailUrl: c.thumbnailUrl,
      },
    });
    totalCoursesCreated++;

    // Modules (Sections)
    let sectionIndex = 0;
    for (const m of c.modules) {
      let section = await prisma.section.findFirst({
        where: { courseId: course.id, title: m.title },
      });
      if (!section) {
        section = await prisma.section.create({
          data: {
            courseId: course.id,
            title: m.title,
            orderIndex: sectionIndex,
          },
        });
      }
      totalSectionsCreated++;
      sectionIndex++;

      // Lessons
      let lessonIndex = 0;
      for (const l of m.lessons) {
        let lesson = await prisma.lesson.findFirst({
          where: { sectionId: section.id, title: l.title },
        });
        if (!lesson) {
          lesson = await prisma.lesson.create({
            data: {
              sectionId: section.id,
              title: l.title,
              durationSeconds: l.durationSeconds,
              videoUrl: l.videoUrl,
              isFreePreview: l.isFreePreview,
              orderIndex: lessonIndex,
            },
          });
        }
        totalLessonsCreated++;
        lessonIndex++;
      }
    }

    // Exam / Quiz
    if (c.quiz) {
      let exam = await prisma.exam.findFirst({
        where: { tenantId, title: c.quiz.title },
      });
      if (!exam) {
        exam = await prisma.exam.create({
          data: {
            tenantId,
            title: c.quiz.title,
            durationMinutes: 30,
            totalMarks: 20,
            passingMarks: 12,
            negativeMarkingRatio: 0,
            isProctored: false,
            status: 'PUBLISHED' as any,
          },
        });
      }

      let examSection = await prisma.examSection.findFirst({
        where: { examId: exam.id },
      });
      if (!examSection) {
        examSection = await prisma.examSection.create({
          data: {
            examId: exam.id,
            title: 'Multiple Choice Assessment',
            orderIndex: 0,
            durationMinutes: 30,
          },
        });
      }

      for (const q of c.quiz.questions) {
        const existingQ = await prisma.question.findFirst({
          where: { examId: exam.id, questionText: q.q },
        });
        if (!existingQ) {
          await prisma.question.create({
            data: {
              tenantId,
              examId: exam.id,
              sectionId: examSection.id,
              questionText: q.q,
              options: q.options,
              correctAnswer: q.answer,
              explanation: q.explanation,
              positiveMarks: 4.0,
              negativeMarks: 0.0,
            },
          });
        }
      }

      // Also create AIGeneratedQuiz entry for in-app quiz widgets
      const existingAiQuiz = await prisma.aIGeneratedQuiz.findFirst({
        where: { tenantId, title: c.quiz.title },
      });
      if (!existingAiQuiz) {
        await prisma.aIGeneratedQuiz.create({
          data: {
            tenantId,
            userId: instructorId,
            title: c.quiz.title,
            difficulty: 'Intermediate',
            totalCount: c.quiz.questions.length,
            questions: c.quiz.questions.map((item, idx) => ({
              id: idx + 1,
              question: item.q,
              options: item.options,
              correctAnswer: item.answer,
              explanation: item.explanation,
            })),
          },
        });
      }
      totalQuizzesCreated++;
    }

    // Auto-enroll primary student users in these courses for immediate live class alerts
    const studentUsers = await prisma.user.findMany({
      where: { role: 'STUDENT', tenantId },
      select: { id: true },
    });
    for (const student of studentUsers) {
      await prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: student.id,
            courseId: course.id,
          },
        },
        create: {
          userId: student.id,
          courseId: course.id,
          progressPct: 20,
        },
        update: {},
      });
    }
  }

  console.log(`✅ Successfully seeded:`);
  console.log(`   - ${totalCoursesCreated} Web Development Courses`);
  console.log(`   - ${totalSectionsCreated} Comprehensive Modules`);
  console.log(`   - ${totalLessonsCreated} Detailed Lessons`);
  console.log(`   - ${totalQuizzesCreated} Interactive Quizzes`);
}

// Direct execution support
if (require.main === module) {
  seedWebDevCourses()
    .then(async () => {
      await prisma.$disconnect();
      console.log('🎉 Web Development Courses Seeding Completed Successfully.');
      process.exit(0);
    })
    .catch(async (e) => {
      console.error('❌ Error seeding courses:', e);
      await prisma.$disconnect();
      process.exit(1);
    });
}

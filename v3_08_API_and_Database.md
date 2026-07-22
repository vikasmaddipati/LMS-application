# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 3: API Contracts & Database Schemas*

---

## 6. API Design & Contracts

To ensure robust mobile-backend communication, strict API contracts are defined using OpenAPI 3.0 standards. All API routes require `Authorization: Bearer <JWT>` except login/registration.

### 6.1 Sample Contract: Create Course (POST `/api/v1/courses`)

**Request Payload (DTO):**
```json
{
  "title": "Advanced Flutter Engineering",
  "description": "Master deep architectural patterns in Flutter.",
  "price": 49.99,
  "currency": "USD",
  "instructorId": "e2f89c4a-1b5e-4e8c-8f92-94b2a8d432b1",
  "isPublished": false
}
```

**Success Response (201 Created):**
```json
{
  "status": "success",
  "message": "Course drafted successfully.",
  "data": {
    "courseId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "slug": "advanced-flutter-engineering",
    "createdAt": "2026-07-20T10:15:30Z"
  }
}
```

### 6.2 API Rate Limiting Strategy
- **Global Limit:** 100 requests per IP per minute (protects against DDoS).
- **Endpoint Specific Limit:** `/api/v1/auth/login` is limited to 5 attempts per 15 minutes per IP to prevent brute-force attacks.
- **Header Injection:** All responses contain `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` to allow the Flutter app to throttle its requests gracefully.

---

## 7. Database Engineering & Migrations

### 7.1 PostgreSQL Schema Design
The schema enforces strong referential integrity. UUIDv4 is used for all Primary Keys to enable safe, distributed record creation without collision.

```sql
-- Core Tenants Table
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    custom_domain VARCHAR(255) UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Core Users Table (Isolated by Tenant)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'STUDENT',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, email) -- Prevents duplicate emails inside the same tenant
);

-- Wallet & Ledger (Event Sourced Architecture)
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- 'CREDIT' or 'DEBIT'
    reference_id UUID, -- Maps to order_id or refund_id
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 7.2 Zero-Downtime Migration Strategy
Executing `ALTER TABLE` commands on a monolithic database holding millions of rows can lock tables and cause downtime.

**Strategy:**
1. **Expand, Migrate, Contract (Parallel Deployments):**
   - *Expand:* Create the new column (`new_column`) in the database.
   - *Deploy:* Deploy backend code that writes to *both* `old_column` and `new_column`, but reads from `old_column`.
   - *Migrate:* Run a background script to backfill `new_column` with data from `old_column` for existing rows in small batches (e.g., `LIMIT 1000`).
   - *Switch:* Deploy backend code that reads and writes exclusively to `new_column`.
   - *Contract:* Drop `old_column` from the database.
2. **Outcome:** A schema upgrade is performed safely on a live system without 503 errors or locking the tables for more than a few milliseconds.

# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 4: Enterprise Operations, Security & STRIDE Threat Modeling*

---

## 8. Enterprise Operations & Playbooks

### 8.1 Disaster Recovery & Backup Matrix
To guarantee 99.99% availability, strict Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) are defined.

| Resource | Backup Method | RPO (Data Loss) | RTO (Downtime) | Retention Policy |
|----------|---------------|-----------------|----------------|------------------|
| **PostgreSQL** | RDS Auto-Snapshots + Continuous WAL | < 5 minutes | < 10 minutes | 35 Days (Active) / 7 Years (Glacier) |
| **Redis** | AOF (Append-Only File) Sync | < 1 second | < 2 minutes | Volatile (No long-term retention) |
| **AWS S3 (Videos)** | Cross-Region Replication (CRR) | < 15 minutes | < 5 minutes | Indefinite (Intelligent Tiering) |

### 8.2 Load Testing Strategy & Benchmarks
Before every major release, load testing is conducted using **k6** to simulate spike traffic.
- **Scenario:** 5,000 users attempting to login and load the dashboard simultaneously (simulating a crash recovery spike).
- **Methodology:** Scripts simulate the exact API lifecycle (Login -> Fetch Cache -> Read DB).
- **Target Thresholds:** 99% of requests must complete without error; max latency < 800ms during the spike.

---

## 9. Security Architecture & Threat Modeling

### 9.1 STRIDE Threat Modeling Analysis
Every module undergoes STRIDE analysis to classify and mitigate security vulnerabilities before code is written.

1. **Spoofing (Identity):** 
   - *Threat:* An attacker intercepts a JWT to impersonate an Admin.
   - *Mitigation:* Tokens are strictly validated using RS256 asymmetric keys. The application binds JWTs to the user's IP/Device fingerprint to detect token theft.
2. **Tampering (Data):**
   - *Threat:* A student modifies the API payload to mark an exam as passed.
   - *Mitigation:* The backend recalculates all scores on the server. DTOs aggressively strip unauthorized fields using `whitelist: true` in NestJS.
3. **Repudiation:**
   - *Threat:* An instructor denies deleting a course.
   - *Mitigation:* A strict, append-only `AuditLogs` table tracks every `DELETE` or `UPDATE` operation with the user's ID, timestamp, and IP.
4. **Information Disclosure:**
   - *Threat:* Cross-tenant data leakage (Student in Tenant A sees Tenant B's courses).
   - *Mitigation:* Prisma Global Middleware automatically injects `WHERE tenant_id = X` into every single query. It is mathematically impossible to fetch cross-tenant data accidentally.
5. **Denial of Service (DoS):**
   - *Threat:* Botnets flood the LiveKit server to crash a class.
   - *Mitigation:* AWS Shield Advanced and Cloudflare WAF block volumetric attacks. Application-level Redis rate-limiting drops excessive requests.
6. **Elevation of Privilege:**
   - *Threat:* A student accesses the Super Admin billing dashboard.
   - *Mitigation:* Role-Based Access Control (RBAC) Decorators enforce authorization at the controller boundary. A `STUDENT` token throws a 403 Forbidden instantly.

### 9.2 Secrets Rotation & IAM
- **Secrets Management:** The platform utilizes **HashiCorp Vault**. Database passwords are automatically rotated every 30 days without human intervention.
- **IAM (Identity and Access Management):** Kubernetes Pods use IAM Roles for Service Accounts (IRSA). A pod processing videos only has permission to write to the specific S3 `processed` bucket, enforcing the Principle of Least Privilege.

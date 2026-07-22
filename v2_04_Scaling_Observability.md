# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v2.0**

*Volume 4: Database Scaling, Observability & Performance*

---

## 13. Database Scaling & Optimization

### 13.1 PostgreSQL Partitioning Strategy
To handle massive throughput in the `community_messages` and `audit_logs` tables, the system uses **Declarative Partitioning**. 
- Tables are partitioned by `RANGE` on the `created_at` timestamp (e.g., one partition per month).
- This drastically reduces B-Tree index size and allows old data to be easily dropped or moved to cold storage without locking the primary table.

### 13.2 Read Replicas & CQRS Implementation
```mermaid
graph LR
    A[NestJS Backend] -->|Writes / Updates| B[(Primary Master DB)]
    A -->|Heavy Reads / Analytics| C[(Read Replica 1)]
    A -->|Dashboards| D[(Read Replica 2)]
    
    B -.->|Asynchronous Replication| C
    B -.->|Asynchronous Replication| D
```
- Complex Admin dashboard aggregations and Reporting Engine exports (CSV/PDF) are strictly routed to Read Replicas to ensure student checkouts and live test submissions are never delayed by database locks.

### 13.3 Redis Cluster Architecture
For high availability, Redis operates in **Cluster Mode** with 3 master nodes and 3 replica nodes. This setup automatically shards the cache keys across nodes, allowing the caching layer to scale horizontally to handle millions of simultaneous operations.

---

## 14. Observability & Telemetry

### 14.1 Architecture Overview
Enterprise platforms require deep visibility into production systems to detect anomalies before they cause outages.

### 14.2 ELK Stack (Logging)
- **Elasticsearch, Logstash, Kibana (ELK):** All application logs are standardized in JSON format. Filebeat runs as a DaemonSet on Kubernetes nodes, forwarding logs to Logstash for processing before storing them in Elasticsearch. Kibana is used by the DevOps team for tracing errors across microservices.

### 14.3 Prometheus & Grafana (Monitoring)
- **Prometheus:** Scrapes metric endpoints every 15 seconds. Key metrics include HTTP 5xx error rates, Active Socket Connections, CPU throttling, and Queue Backlogs.
- **Grafana:** Visualizes Prometheus data. Alerts are configured to ping the on-call engineering team via PagerDuty/Slack if the API error rate exceeds 1% for more than 2 minutes.

### 14.4 OpenTelemetry (Tracing)
OpenTelemetry instruments the Node.js backend to inject trace IDs into every request. This allows visualizing the exact path of a request across the API Gateway, Auth Service, Cache, and Database to identify exactly which component is causing latency.

---

## 15. Cost Estimation & Infrastructure Economics

### 15.1 Variable Cost Modeling
The architecture is designed to scale dynamically, optimizing cloud spend:
- **Compute (EKS/EC2):** Kubernetes HPA scales down pods during low-traffic periods (e.g., midnight in primary regions), reducing compute costs by up to 40%.
- **Live Video (LiveKit):** Self-hosting WebRTC media servers significantly undercuts SaaS providers (like Zoom SDK) at scale, reducing the cost per participant minute by ~70%.
- **Storage:** S3 Intelligent-Tiering automatically moves old raw video files and inactive course assets to infrequent access tiers.

---

## 16. Tenant Onboarding & White-Label Lifecycle

### 16.1 Automated Provisioning Flow
```mermaid
sequenceDiagram
    participant Sales
    participant SuperAdmin
    participant DevOps_Pipeline
    participant DB
    
    Sales->>SuperAdmin: Trigger New Tenant Creation
    SuperAdmin->>DB: Allocate `tenant_id` and Setup Schema Views
    SuperAdmin->>DevOps_Pipeline: Inject White-Label Variables (Logos, Colors)
    DevOps_Pipeline->>DevOps_Pipeline: Compile custom Flutter Web build
    DevOps_Pipeline->>Cloudflare: Map Custom Domain (e.g., learn.institute.com)
    DevOps_Pipeline-->>Sales: Provisioning Complete (60 seconds)
```
- **White-Labeling:** The Flutter app receives its theming data (Primary Color, Font, Logos) dynamically via a config API endpoint during initialization, ensuring zero required code changes to onboard a visually distinct client.

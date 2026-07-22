# NEXT-GENERATION LMS & COMMUNITY LEARNING ECOSYSTEM
**Enterprise Software Architecture Document v3.0**

*Volume 2: Comprehensive UML & Cloud Infrastructure*

---

## 4. Advanced UML Modeling

### 4.1 Sequence Diagram: Live Class Attendance Lifecycle
This diagram illustrates the precise technical interactions ensuring strict, non-repudiable attendance tracking.

```mermaid
sequenceDiagram
    autonumber
    participant Student App
    participant NGINX Gateway
    participant NestJS API
    participant LiveKit SFU
    participant PostgreSQL
    
    Student App->>NGINX Gateway: POST /live/join {classId}
    NGINX Gateway->>NestJS API: Verify JWT & Enrollment
    NestJS API->>LiveKit SFU: Request Access Token for Room
    LiveKit SFU-->>NestJS API: Token (valid for 2 hrs)
    NestJS API-->>Student App: Return Token & WebRTC WS URL
    
    Student App->>LiveKit SFU: Connect to WSS with Token
    LiveKit SFU->>NestJS API: Webhook: participant.joined
    NestJS API->>PostgreSQL: Log Event: joined_at (Student X)
    
    Student App->>LiveKit SFU: Disconnect (App Closed)
    LiveKit SFU->>NestJS API: Webhook: participant.left
    NestJS API->>PostgreSQL: Log Event: left_at (Student X)
    NestJS API->>PostgreSQL: Calculate total_seconds_attended
```

### 4.2 State Diagram: AI Proctoring Anomaly State Machine
Defines the strict state transitions a student experiences during a high-stakes exam.

```mermaid
stateDiagram-v2
    [*] --> InitializingCamera
    InitializingCamera --> CapturingBaseline : Permissions Granted
    CapturingBaseline --> ActiveExam : Baseline Verified
    
    ActiveExam --> AnalyzingFrame : Every 5 Seconds
    AnalyzingFrame --> ActiveExam : Frame Clean
    
    AnalyzingFrame --> WarningState : Multiple Faces Detected
    AnalyzingFrame --> WarningState : Voice Detected
    AnalyzingFrame --> WarningState : Eye Tracking Diverged
    
    WarningState --> ActiveExam : Frame Returns Clean
    WarningState --> Terminated : Warning Count >= 3
    
    Terminated --> [*] : Exam Blocked & Admin Notified
```

### 4.3 Activity Diagram: Asynchronous Video Transcoding
Shows the parallel activities required to transcode, DRM encrypt, and notify users of a new course video.

```mermaid
flowchart TD
    Start((Start Upload)) --> UploadS3[Upload MP4 to AWS S3 Raw Bucket]
    UploadS3 --> LambdaTrigger[S3 triggers AWS Lambda]
    LambdaTrigger --> MediaConvert[AWS MediaConvert Job Starts]
    
    MediaConvert --> Fork{Parallel Processing}
    Fork --> Transcode720p[Transcode 720p HLS]
    Fork --> Transcode1080p[Transcode 1080p HLS]
    Fork --> ExtractAudio[Extract Audio for Whisper AI]
    
    Transcode720p --> Sync1[DRM Encryption]
    Transcode1080p --> Sync1
    
    ExtractAudio --> Whisper[OpenAI Whisper Transcription]
    Whisper --> DB[Save Captions to DB]
    
    Sync1 --> ProcessedBucket[Save to S3 Processed Bucket]
    ProcessedBucket --> EventBus[Publish 'video.ready' Event]
    EventBus --> FCM[Push Notification to Enrolled Students]
    FCM --> End((Finish))
```

---

## 5. Network Topology & Infrastructure Modeling

### 5.1 Deployment Diagram: AWS Cloud Infrastructure
This deployment diagram illustrates the physical network segmentation ensuring high security and availability.

```mermaid
flowchart TD
    Internet((Internet)) --> WAF[AWS WAF / Shield]
    WAF --> CloudFront[CloudFront CDN]
    CloudFront --> ALB[Application Load Balancer]
    
    subgraph VPC [AWS Virtual Private Cloud]
        subgraph Public Subnet
            ALB
            Bastion[Bastion Host / VPN]
        end
        
        subgraph Private Subnet - App Tier
            EKS_Node1[EKS Worker Node - AZ a]
            EKS_Node2[EKS Worker Node - AZ b]
        end
        
        subgraph Private Subnet - Data Tier
            RDS_Master[(RDS PostgreSQL Master - AZ a)]
            RDS_Replica[(RDS PostgreSQL Replica - AZ b)]
            Elasticache[(ElastiCache Redis Cluster)]
        end
        
        ALB -->|HTTPS| EKS_Node1
        ALB -->|HTTPS| EKS_Node2
        
        EKS_Node1 --> RDS_Master
        EKS_Node2 --> RDS_Master
        EKS_Node1 --> Elasticache
    end
    
    Bastion -.->|SSH/mTLS| EKS_Node1
    RDS_Master -.->|Sync| RDS_Replica
    
    classDef security fill:#f9f,stroke:#333,stroke-width:2px;
    class WAF,Bastion security;
```

### 5.2 Infrastructure Strategy
- **Public Subnet:** Only the Application Load Balancer (ALB) and Bastion host are exposed to the public internet.
- **Private Subnets:** EKS Nodes (Application code) and the Database layer are placed in private subnets with no public IPs. They access the internet via a NAT Gateway.
- **High Availability (Multi-AZ):** EKS nodes and RDS instances are split across Availability Zones (AZ a and AZ b) to survive datacenter-level outages.

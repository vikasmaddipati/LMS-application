-- Enable pgvector extension for RAG / semantic embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Create Vector Embeddings Table for PDF / Document Chunking
CREATE TABLE IF NOT EXISTS "document_embeddings" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "content_chunk" TEXT NOT NULL,
    "embedding" vector(1536), -- Dimension for OpenAI text-embedding-3-small
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON "document_embeddings" USING ivfflat ("embedding" vector_cosine_ops);

-- Partitioning community_messages by Range (Monthly)
CREATE TABLE IF NOT EXISTS "community_messages_partitioned" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "channel_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY ("id", "created_at")
) PARTITION BY RANGE ("created_at");

-- Sample Partitions for 2026
CREATE TABLE "community_messages_2026_07" PARTITION OF "community_messages_partitioned"
    FOR VALUES FROM ('2026-07-01 00:00:00') TO ('2026-08-01 00:00:00');

CREATE TABLE "community_messages_2026_08" PARTITION OF "community_messages_partitioned"
    FOR VALUES FROM ('2026-08-01 00:00:00') TO ('2026-09-01 00:00:00');

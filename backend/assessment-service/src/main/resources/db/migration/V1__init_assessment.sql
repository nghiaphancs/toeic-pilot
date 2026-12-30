CREATE TABLE IF NOT EXISTS question_groups (
    id UUID PRIMARY KEY,
    toeic_part SMALLINT NOT NULL CHECK (toeic_part BETWEEN 1 AND 7),
    passage_text TEXT,
    audio_storage_key VARCHAR(512),
    image_storage_key VARCHAR(512),
    source_type VARCHAR(32) NOT NULL DEFAULT 'OFFICIAL', -- OFFICIAL | AI_GENERATED
    approval_status VARCHAR(32) NOT NULL DEFAULT 'APPROVED', -- DRAFT | APPROVED | REJECTED
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY,
    group_id UUID REFERENCES question_groups(id) ON DELETE CASCADE,
    toeic_part SMALLINT NOT NULL CHECK (toeic_part BETWEEN 1 AND 7),
    question_text TEXT,
    options_json JSONB NOT NULL,
    correct_option VARCHAR(8) NOT NULL,
    explanation TEXT,
    difficulty DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    tags_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS skill_mastery_states (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    skill_tag VARCHAR(128) NOT NULL,
    mastery_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    confidence_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    attempt_count INTEGER NOT NULL DEFAULT 0,
    last_practiced_at TIMESTAMPTZ,
    UNIQUE (user_id, skill_tag)
);

-- Transactional Outbox for reliable Kafka event delivery using SKIP LOCKED
CREATE TABLE IF NOT EXISTS outbox_events (
    id UUID PRIMARY KEY,
    aggregate_type VARCHAR(64) NOT NULL,
    aggregate_id VARCHAR(128) NOT NULL,
    topic VARCHAR(128) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING', -- PENDING | SENT | FAILED
    retry_count INTEGER NOT NULL DEFAULT 0,
    next_retry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_outbox_pending
    ON outbox_events (status, next_retry_at)
    WHERE status = 'PENDING';


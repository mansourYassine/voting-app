
BEGIN;

-- =============================================
-- 1. Users: administrators and judges
-- =============================================

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('admin', 'judge')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX users_username_lower_uq
    ON users (LOWER(username));


-- =============================================
-- 2. Participants: trainees
-- =============================================

CREATE TABLE participants (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    field_of_study VARCHAR(128),
    pole VARCHAR(128),
    academic_year VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- =============================================
-- 3. Criteria: judging criteria
-- =============================================

CREATE TABLE criteria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(128) NOT NULL UNIQUE,
    description TEXT,
    display_order SMALLINT NOT NULL UNIQUE
        CHECK (display_order > 0)
);

-- Initial competition criteria
INSERT INTO criteria (name, display_order)
VALUES
    ('Confidence', 1),
    ('Organization', 2),
    ('Content and relevance', 3),
    ('Body language', 4),
    ('Fluency and pronunciation', 5);


-- =============================================
-- 4. Scores: evaluation records
-- =============================================

CREATE TABLE scores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    participant_id BIGINT NOT NULL
        REFERENCES participants(id) ON DELETE CASCADE,

    judge_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- One evaluation per judge for each participant
    CONSTRAINT scores_unique_judge_participant
        UNIQUE (participant_id, judge_id)
);

CREATE INDEX scores_judge_id_idx
    ON scores (judge_id);


-- =============================================
-- 5. Score details: points per criterion
-- =============================================

CREATE TABLE score_details (
    score_id BIGINT NOT NULL
        REFERENCES scores(id) ON DELETE CASCADE,

    criterion_id BIGINT NOT NULL
        REFERENCES criteria(id) ON DELETE RESTRICT,

    points NUMERIC(5,2) NOT NULL
        CHECK (points >= 0),

    -- One score per criterion in each evaluation
    PRIMARY KEY (score_id, criterion_id)
);

COMMIT;

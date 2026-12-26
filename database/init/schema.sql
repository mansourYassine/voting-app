
BEGIN;

-- =============================================
-- 1. Users: administrators and committees
-- =============================================
CREATE TYPE ROLE AS ENUM ('ADMIN', 'COMMITTEE');
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    role ROLE NOT NULL DEFAULT 'COMMITTEE',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- 2. trainees
-- =============================================

CREATE TABLE trainees (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    field_of_study VARCHAR(100) NOT NULL,
    pole VARCHAR(100) NOT NULL,
    academic_year VARCHAR(30) NOT NULL,
    photo_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- A trainee is a duplicate when all data columns match, ignoring case
CREATE UNIQUE INDEX trainees_unique_data
    ON trainees (
        lower(first_name),
        lower(last_name),
        lower(field_of_study),
        lower(pole),
        lower(academic_year)
    );

-- Initial trainees
INSERT INTO trainees (first_name, last_name, field_of_study, pole, academic_year)
VALUES
    ('Yassine', 'Alami', 'Développement digital', 'DIA', '1ère année'),
    ('Salma', 'Benjelloun', 'Génie informatique', 'DIA', '2ème année'),
    ('Omar', 'El Idrissi', 'Génie électrique', 'GEA', '3ème année'),
    ('Fatima Zahra', 'Chakir', 'Génie civil', 'GC', '1ère année'),
    ('Mehdi', 'Ouazzani', 'Génie mécanique', 'GM', '2ème année'),
    ('Aya', 'Tazi', 'Développement digital', 'DIA', '3ème année'),
    ('Hamza', 'Berrada', 'Génie industriel', 'GI', '1ère année'),
    ('Nisrine', 'El Amrani', 'Génie informatique', 'DIA', '2ème année'),
    ('Soufiane', 'Bouazza', 'Génie électrique', 'GEA', '1ère année'),
    ('Imane', 'Lahlou', 'Génie civil', 'GC', '2ème année'),
    ('Amine', 'Kettani', 'Génie mécanique', 'GM', '3ème année'),
    ('Khadija', 'Naciri', 'Génie industriel', 'GI', '1ère année');


-- =============================================
-- 3. Criteria: judging criteria
-- =============================================

CREATE TABLE criteria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(128) NOT NULL UNIQUE,
    position SMALLINT NOT NULL UNIQUE CHECK (position > 0)
);

-- Initial competition criteria, in display/form order
INSERT INTO criteria (name, position)
VALUES
    ('Fluency and pronunciation', 1),
    ('Body language', 2),
    ('Content and relevance', 3),
    ('Organization', 4),
    ('Confidence', 5);


-- =============================================
-- 4. Competitions: live competition state
-- =============================================

CREATE TYPE competition_status AS ENUM ('ACTIVE', 'COMPLETED', 'STOPPED');
CREATE TYPE competition_stage AS ENUM (
    'WAITING',
    'VOTING',
    'SCORES',
    'TOTAL',
    'DELIBERATION',
    'FINAL'
);

CREATE TABLE competitions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status competition_status NOT NULL DEFAULT 'ACTIVE',
    stage competition_stage NOT NULL DEFAULT 'WAITING',
    current_trainee_id BIGINT
        REFERENCES trainees(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    CONSTRAINT competitions_current_trainee_stage CHECK (
        (stage IN ('VOTING', 'SCORES', 'TOTAL') AND current_trainee_id IS NOT NULL)
        OR (stage IN ('WAITING', 'DELIBERATION', 'FINAL') AND current_trainee_id IS NULL)
    )
);

-- At most one competition can be active at a time
CREATE UNIQUE INDEX competitions_single_active
    ON competitions (status)
    WHERE status = 'ACTIVE';

-- Snapshot of judges eligible to vote in a competition
CREATE TABLE competition_judges (
    competition_id BIGINT NOT NULL
        REFERENCES competitions(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (competition_id, user_id)
);

-- Snapshot of trainees taking part in a competition
CREATE TABLE competition_trainees (
    competition_id BIGINT NOT NULL
        REFERENCES competitions(id) ON DELETE CASCADE,
    trainee_id BIGINT NOT NULL
        REFERENCES trainees(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (competition_id, trainee_id)
);


-- =============================================
-- 5. votes: evaluation records
-- =============================================

CREATE TABLE votes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    competition_id BIGINT NOT NULL
        REFERENCES competitions(id) ON DELETE CASCADE,
    trainee_id BIGINT NOT NULL
        REFERENCES trainees(id) ON DELETE CASCADE,
    committee_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ,
    -- One evaluation per committee for each trainee in a competition
    CONSTRAINT votes_unique_competition_trainee_committee
        UNIQUE (competition_id, trainee_id, committee_id)
);

-- =============================================
-- 6. vote details: points per criteria
-- =============================================

CREATE TABLE vote_details (
    vote_id BIGINT NOT NULL
        REFERENCES votes(id) ON DELETE CASCADE,

    criterion_id BIGINT NOT NULL
        REFERENCES criteria(id) ON DELETE RESTRICT,

    points INTEGER NOT NULL CHECK (points >= 0 AND points <= 20),
    -- One vote per criterion in each evaluation
    PRIMARY KEY (vote_id, criterion_id)
);

-- =============================================
-- 7. Final ranking per competition
-- =============================================

CREATE TABLE competition_rankings (
    competition_id BIGINT NOT NULL
        REFERENCES competitions(id) ON DELETE CASCADE,
    trainee_id BIGINT NOT NULL
        REFERENCES trainees(id) ON DELETE CASCADE,
    rank INTEGER NOT NULL CHECK (rank > 0),
    PRIMARY KEY (competition_id, trainee_id),
    -- Ranks are unique within a competition
    CONSTRAINT competition_rankings_unique_rank
        UNIQUE (competition_id, rank)
);

COMMIT;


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

-- Initial committee members (seed password for all: committee123)
INSERT INTO users (username, password_hash, first_name, last_name, role)
VALUES
    ('nelfassi', 'committee123', 'Nadia', 'El Fassi', 'COMMITTEE'),
    ('kbennis', 'committee123', 'Karim', 'Bennis', 'COMMITTEE'),
    ('lchraibi', 'committee123', 'Leila', 'Chraibi', 'COMMITTEE'),
    ('yamrani', 'committee123', 'Youssef', 'Amrani', 'COMMITTEE')
ON CONFLICT (username) DO NOTHING;

-- Insert the admin
INSERT INTO users (username, password_hash, first_name, last_name, role, is_active)
VALUES ('mustafa', '12345678', 'Mustafa', 'English', 'ADMIN', TRUE);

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
    name VARCHAR(128) NOT NULL UNIQUE
);

-- Initial competition criteria
INSERT INTO criteria (name)
VALUES
    ('Confidence'),
    ('Organization'),
    ('Content and relevance'),
    ('Body language'),
    ('Fluency and pronunciation');


-- =============================================
-- 4. votes: evaluation records
-- =============================================

CREATE TABLE votes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    trainee_id BIGINT NOT NULL
        REFERENCES trainees(id) ON DELETE CASCADE,
    committee_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ,
    -- One evaluation per committee for each trainee
    CONSTRAINT votes_unique_committee_trainee
        UNIQUE (trainee_id, committee_id)
);

-- =============================================
-- 5. vote details: points per criteria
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

COMMIT;
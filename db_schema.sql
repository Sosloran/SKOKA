-- =========================================================
-- SKOKA · esquema de base de datos (PostgreSQL)
-- Fase 2: back-end real con Auth (JWT), KYC y pasarelas.
-- =========================================================

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  phone         VARCHAR(40),
  password_hash VARCHAR(255),
  role          VARCHAR(20) DEFAULT 'client', -- client | model | admin
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS models (
  id            SERIAL PRIMARY KEY,
  user_id       INT REFERENCES users(id) ON DELETE CASCADE,
  stage_name    VARCHAR(120) NOT NULL,
  age           INT CHECK (age >= 18),
  city          VARCHAR(120),
  zone          VARCHAR(120),
  country       VARCHAR(40) DEFAULT 'RD',
  height_cm     INT,
  hair          VARCHAR(60),
  about         TEXT,
  rate_per_hour NUMERIC(10,2),
  currency      VARCHAR(10) DEFAULT 'USD',
  languages     TEXT[],
  services      TEXT[],
  whatsapp      VARCHAR(40),
  telegram      VARCHAR(80),
  verified      BOOLEAN DEFAULT FALSE,
  available     BOOLEAN DEFAULT FALSE,
  plan          VARCHAR(20) DEFAULT 'Basico',
  boosted_until TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media (
  id         SERIAL PRIMARY KEY,
  model_id   INT REFERENCES models(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  kind       VARCHAR(10) DEFAULT 'photo', -- photo | video
  is_private BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS plans (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(40) UNIQUE NOT NULL,
  price      NUMERIC(10,2) NOT NULL,
  period     VARCHAR(20) DEFAULT 'month',
  features   TEXT[],
  active     BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id          SERIAL PRIMARY KEY,
  model_id    INT REFERENCES models(id) ON DELETE CASCADE,
  plan_id     INT REFERENCES plans(id),
  status      VARCHAR(20) DEFAULT 'active', -- active | paused | cancelled
  started_at  TIMESTAMPTZ DEFAULT NOW(),
  expires_at  TIMESTAMPTZ,
  auto_renew  BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS kyc (
  id           SERIAL PRIMARY KEY,
  model_id     INT REFERENCES models(id) ON DELETE CASCADE,
  doc_type     VARCHAR(40),
  doc_url      TEXT,
  selfie_url   TEXT,
  status       VARCHAR(20) DEFAULT 'pending', -- pending | approved | rejected
  reviewed_at  TIMESTAMPTZ,
  reviewed_by  INT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL PRIMARY KEY,
  model_id    INT REFERENCES models(id) ON DELETE CASCADE,
  rating      NUMERIC(2,1) CHECK (rating >= 0 AND rating <= 5),
  comment     TEXT,
  approved    BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
  id            SERIAL PRIMARY KEY,
  model_id      INT REFERENCES models(id),
  amount        NUMERIC(10,2),
  currency      VARCHAR(10) DEFAULT 'USD',
  method        VARCHAR(30), -- stripe | paypal | crypto | bank
  status        VARCHAR(20) DEFAULT 'pending',
  reference     TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_models_available ON models(available);
CREATE INDEX IF NOT EXISTS idx_models_verified ON models(verified);
CREATE INDEX IF NOT EXISTS idx_models_plan ON models(plan);

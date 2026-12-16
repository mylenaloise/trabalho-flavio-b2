-- Estrutura inicial do banco Neon (PostgreSQL).
-- As instruções ALTER também permitem atualizar uma tabela users já criada anteriormente.
-- Este esquema é uma base para a migração dos dados que hoje ficam no localStorage.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('cliente', 'freelancer', 'admin')),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  cpf TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ativo',
  birth_date DATE,
  phone TEXT,
  cnpj TEXT,
  notifications BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_date DATE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS cnpj TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS notifications BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS freelancer_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  description TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  skills TEXT[] NOT NULL DEFAULT '{}',
  average_price NUMERIC(12,2),
  pix_key TEXT
);

CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);
CREATE INDEX IF NOT EXISTS users_cpf_idx ON users (cpf);

CREATE TABLE IF NOT EXISTS service_requests (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  category TEXT,
  description TEXT NOT NULL,
  budget NUMERIC(12,2),
  deadline DATE,
  status TEXT NOT NULL DEFAULT 'aberta',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

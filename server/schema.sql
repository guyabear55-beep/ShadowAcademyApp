-- PostgreSQL schema for Shadow Academy

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  role VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE areas (
  id SERIAL PRIMARY KEY,
  name VARCHAR(128) NOT NULL UNIQUE
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(512) NOT NULL,
  area_id INTEGER REFERENCES areas(id) ON DELETE SET NULL,
  room VARCHAR(255),
  assigned_to_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  frequency VARCHAR(128),
  duration VARCHAR(128),
  icon VARCHAR(64),
  status VARCHAR(64) DEFAULT 'not started',
  notes TEXT,
  created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE task_supplies (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  supply_text TEXT NOT NULL
);

CREATE TABLE task_directions (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  direction_text TEXT NOT NULL,
  step_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE task_completions (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  completion_date DATE NOT NULL,
  completed_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (task_id, completion_date)
);

INSERT INTO areas (name) VALUES
  ('Environmental'),
  ('Physical'),
  ('Finance'),
  ('Family'),
  ('Academic'),
  ('Shadow'),
  ('Spiritual');

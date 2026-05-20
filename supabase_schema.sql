-- SQL Migration schema for Supabase Postgres
-- Copy and paste this directly into the Supabase SQL editor to bootstrap the database.

-- Disable triggers and enable foreign key constraints
SET session_replication_role = 'replica';

-- 1. Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  role VARCHAR NOT NULL DEFAULT 'student',
  avatar VARCHAR,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create subjects table
CREATE TABLE IF NOT EXISTS public.subjects (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  stream VARCHAR NOT NULL,
  class VARCHAR NOT NULL DEFAULT '12',
  icon VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create papers table
CREATE TABLE IF NOT EXISTS public.papers (
  id VARCHAR PRIMARY KEY,
  subject_id VARCHAR NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title VARCHAR NOT NULL,
  year INTEGER NOT NULL,
  set VARCHAR NOT NULL,
  class VARCHAR NOT NULL DEFAULT '12',
  stream VARCHAR NOT NULL DEFAULT 'Science',
  difficulty VARCHAR NOT NULL DEFAULT 'Medium',
  marks INTEGER NOT NULL DEFAULT 70,
  duration INTEGER NOT NULL DEFAULT 180,
  file_url VARCHAR NOT NULL,
  marking_scheme_url VARCHAR NOT NULL,
  uploaded_by VARCHAR REFERENCES public.users(id) ON DELETE SET NULL,
  views INTEGER NOT NULL DEFAULT 0,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create saved_papers table
CREATE TABLE IF NOT EXISTS public.saved_papers (
  id VARCHAR PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  paper_id VARCHAR NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, paper_id)
);

-- 5. Create mistakes table
CREATE TABLE IF NOT EXISTS public.mistakes (
  id VARCHAR PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  paper_id VARCHAR NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  question_id VARCHAR NOT NULL,
  question_text TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  weak_topic VARCHAR NOT NULL DEFAULT '',
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Create revision_activity table
CREATE TABLE IF NOT EXISTS public.revision_activity (
  id VARCHAR PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  paper_id VARCHAR NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  score INTEGER,
  time_spent INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, paper_id)
);

-- Seed initial subjects
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('maths', 'Mathematics', 'Science', '12', 'calculate') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('physics', 'Physics', 'Science', '12', 'science') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('chemistry', 'Chemistry', 'Science', '12', 'biotech') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('biology', 'Biology', 'Science', '12', 'dna') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('cs', 'Computer Science', 'Science', '12', 'terminal') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.subjects (id, name, stream, class, icon) VALUES
('english', 'English Core', 'General', '12', 'menu_book') ON CONFLICT (id) DO NOTHING;

-- Restore session replication role
SET session_replication_role = 'origin';

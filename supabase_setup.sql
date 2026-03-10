-- =============================================
-- LIFEGRAPH — Supabase SQL Setup
-- Supabase → SQL Editor → New Query → Run
-- =============================================

-- 1. TASKS jadvali
CREATE TABLE IF NOT EXISTS tasks (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  local_id     TEXT,
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title        TEXT NOT NULL,
  duration     INTEGER DEFAULT NULL,
  date         DATE DEFAULT CURRENT_DATE,
  completed    BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FOCUS_SESSIONS jadvali
CREATE TABLE IF NOT EXISTS focus_sessions (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  task_id      UUID REFERENCES tasks(id) ON DELETE SET NULL,
  duration     INTEGER DEFAULT 0,
  date         DATE DEFAULT CURRENT_DATE,
  type         TEXT DEFAULT 'focus',
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 3. USER_DATA jadvali (barcha localStorage ma'lumotlari)
CREATE TABLE IF NOT EXISTS user_data (
  user_id           UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  focus_daily_data  JSONB DEFAULT '{}',
  task_dictionary   JSONB DEFAULT '{}',
  task_history      JSONB DEFAULT '{}',
  active_tasks      JSONB DEFAULT '[]',
  goal_and_term     JSONB DEFAULT NULL,
  durations         JSONB DEFAULT NULL,
  sessions          JSONB DEFAULT NULL,
  goal_hours        FLOAT DEFAULT 2,
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- 4. updated_at avtomatik yangilash
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tasks_updated_at ON tasks;
CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS user_data_updated_at ON user_data;
CREATE TRIGGER user_data_updated_at
  BEFORE UPDATE ON user_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 5. Row Level Security (RLS)
ALTER TABLE tasks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_data      ENABLE ROW LEVEL SECURITY;

-- Tasks policies
DROP POLICY IF EXISTS "tasks_select" ON tasks;
DROP POLICY IF EXISTS "tasks_insert" ON tasks;
DROP POLICY IF EXISTS "tasks_update" ON tasks;
DROP POLICY IF EXISTS "tasks_delete" ON tasks;
CREATE POLICY "tasks_select" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "tasks_insert" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "tasks_update" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "tasks_delete" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- Focus sessions policies
DROP POLICY IF EXISTS "focus_select" ON focus_sessions;
DROP POLICY IF EXISTS "focus_insert" ON focus_sessions;
CREATE POLICY "focus_select" ON focus_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "focus_insert" ON focus_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User data policies
DROP POLICY IF EXISTS "user_data_all" ON user_data;
CREATE POLICY "user_data_all" ON user_data
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 6. Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;

-- =============================================
-- MUHIM: Supabase Dashboard → Auth → Settings
-- "Enable email confirmations" ni O'CHIRING
-- (Shaxsiy foydalanish uchun tasdiq kerak emas)
-- =============================================

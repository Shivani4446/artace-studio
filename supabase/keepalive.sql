-- Keep-alive table for Artace Studio
-- Run this once in Supabase SQL Editor
--
-- Supabase's free plan pauses a project after 7 days without database
-- activity. .github/workflows/supabase-keepalive.yml reads this table every
-- 3 days through the REST API so the project always has recent activity,
-- even in a quiet week with no form submissions.
--
-- The table holds a single row and nothing sensitive, so the public anon key
-- is allowed to read it (and only it). No write access is granted.

CREATE TABLE IF NOT EXISTS keepalive (
  id SMALLINT PRIMARY KEY DEFAULT 1,
  note TEXT NOT NULL DEFAULT 'Read every 3 days by GitHub Actions to stop the free-plan pause.',
  CONSTRAINT keepalive_single_row CHECK (id = 1)
);

INSERT INTO keepalive (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE keepalive ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of keepalive" ON keepalive;
CREATE POLICY "Allow public read of keepalive" ON keepalive
  FOR SELECT
  USING (true);

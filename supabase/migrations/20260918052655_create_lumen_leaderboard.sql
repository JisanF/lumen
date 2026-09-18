/*
# Create Lumen game leaderboard table (single-tenant, no auth)

1. New Tables
- `lumen_scores`
  - `id` (uuid, primary key)
  - `player_name` (text, not null, the player's display name)
  - `score` (integer, not null, the player's score)
  - `level` (integer, not null, the level reached)
  - `orbs_collected` (integer, not null, number of light orbs collected)
  - `created_at` (timestamptz, default now)

2. Security
- Enable RLS on `lumen_scores`.
- Allow anon + authenticated to read all scores (public leaderboard).
- Allow anon + authenticated to insert new scores (submit score).
- No updates or deletes (scores are immutable once submitted).

3. Indexes
- `idx_lumen_scores_score_desc` — for fast leaderboard queries ordered by score descending.
*/

CREATE TABLE IF NOT EXISTS lumen_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  score integer NOT NULL,
  level integer NOT NULL DEFAULT 1,
  orbs_collected integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lumen_scores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_lumen_scores" ON lumen_scores;
CREATE POLICY "anon_select_lumen_scores" ON lumen_scores FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_lumen_scores" ON lumen_scores;
CREATE POLICY "anon_insert_lumen_scores" ON lumen_scores FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_lumen_scores_score_desc ON lumen_scores (score DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- NutriSnap — Database Schema
-- Paste this entire file into: Supabase Dashboard → SQL Editor → Run
-- ═══════════════════════════════════════════════════════════════════════════


-- ── 1. user_goals ───────────────────────────────────────────────────────────
-- One row per user. Stores nutrition targets and physical profile.

CREATE TABLE public.user_goals (
  id             uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid         NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  calorie_goal   integer      NOT NULL DEFAULT 1800,
  protein_goal   integer      NOT NULL DEFAULT 120,
  carbs_goal     integer      NOT NULL DEFAULT 250,
  fat_goal       integer      NOT NULL DEFAULT 65,
  weight         numeric(5,1),
  height         numeric(5,1),
  age            integer      CHECK (age BETWEEN 15 AND 120),
  gender         text         CHECK (gender IN ('male', 'female')),
  activity_level text         CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  created_at     timestamptz  NOT NULL DEFAULT now(),
  updated_at     timestamptz  NOT NULL DEFAULT now()
);


-- ── 2. meals ────────────────────────────────────────────────────────────────
-- Every food item a user logs, tied to a date.

CREATE TABLE public.meals (
  id         uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date       date         NOT NULL,
  name       text         NOT NULL,
  calories   integer      NOT NULL CHECK (calories >= 0),
  protein    numeric(6,1) NOT NULL DEFAULT 0 CHECK (protein >= 0),
  carbs      numeric(6,1) NOT NULL DEFAULT 0 CHECK (carbs >= 0),
  fat        numeric(6,1) NOT NULL DEFAULT 0 CHECK (fat >= 0),
  serving    text,
  logged_at  timestamptz  NOT NULL DEFAULT now(),
  created_at timestamptz  NOT NULL DEFAULT now()
);

-- Index for common query: "get all meals for user on date"
CREATE INDEX idx_meals_user_date ON public.meals (user_id, date);


-- ── 3. Auto-update updated_at on user_goals ─────────────────────────────────

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_user_goals_updated_at
  BEFORE UPDATE ON public.user_goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ── 4. daily_summary view ───────────────────────────────────────────────────
-- Aggregates meals per day + joins the user's calorie goal.
-- Used by GET /api/daily/:date

CREATE OR REPLACE VIEW public.daily_summary AS
SELECT
  m.user_id,
  m.date,
  COALESCE(SUM(m.calories), 0)::integer  AS calories,
  COALESCE(SUM(m.protein),  0)           AS protein,
  COALESCE(SUM(m.carbs),    0)           AS carbs,
  COALESCE(SUM(m.fat),      0)           AS fat,
  COALESCE(g.calorie_goal, 1800)::integer AS goal
FROM public.meals m
LEFT JOIN public.user_goals g ON g.user_id = m.user_id
GROUP BY m.user_id, m.date, g.calorie_goal;


-- ── 5. Row Level Security ───────────────────────────────────────────────────
-- Users can only read/write their own rows.

ALTER TABLE public.user_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals      ENABLE ROW LEVEL SECURITY;

-- user_goals
CREATE POLICY "select own goals"  ON public.user_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert own goals"  ON public.user_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update own goals"  ON public.user_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete own goals"  ON public.user_goals FOR DELETE USING (auth.uid() = user_id);

-- meals
CREATE POLICY "select own meals"  ON public.meals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert own meals"  ON public.meals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update own meals"  ON public.meals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete own meals"  ON public.meals FOR DELETE USING (auth.uid() = user_id);


-- ── Done ────────────────────────────────────────────────────────────────────
-- Tables:  public.user_goals, public.meals
-- View:    public.daily_summary
-- RLS:     enabled on both tables (users see only their own data)

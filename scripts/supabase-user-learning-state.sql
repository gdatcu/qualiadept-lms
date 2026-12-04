-- ============================================================================
-- QualiAdept LMS — Unified Cloud Learning Progress Table (v2.4.0)
-- Supabase Project: uibnmpubdszfpuydefkg (Owner account hint: a•••••••d•••13@g••••.com)
-- Run once in Supabase Dashboard -> SQL Editor
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_learning_state (
  user_id            TEXT PRIMARY KEY,              -- Kinde immutable subject ID (sub) or email fallback
  user_email         TEXT,                          -- Convenience reference for support & PRO upgrades
  completed_lessons  JSONB NOT NULL DEFAULT '{}'::jsonb,
  istqb_stats        JSONB NOT NULL DEFAULT '{"history":[],"chapterLifetime":{}}'::jsonb,
  hub_bookmarks      JSONB NOT NULL DEFAULT '[]'::jsonb,
  challenge_progress JSONB NOT NULL DEFAULT '{"central":{},"codeSnippets":{}}'::jsonb,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast lookup by email (helpful for admin lookups / support)
CREATE INDEX IF NOT EXISTS idx_user_learning_state_email
  ON public.user_learning_state (user_email);

-- Auto-maintain updated_at timestamp on every upsert
CREATE OR REPLACE FUNCTION public.set_user_learning_state_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_user_learning_state_updated_at ON public.user_learning_state;
CREATE TRIGGER trg_user_learning_state_updated_at
  BEFORE UPDATE ON public.user_learning_state
  FOR EACH ROW
  EXECUTE FUNCTION public.set_user_learning_state_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.user_learning_state ENABLE ROW LEVEL SECURITY;

-- OPTION A (Active immediately — matches existing challenge_progress / article_reactions setup):
-- Works right away with the publishable key without additional Kinde JWKS setup.
DROP POLICY IF EXISTS "Allow publishable sync for user_learning_state" ON public.user_learning_state;
CREATE POLICY "Allow publishable sync for user_learning_state"
  ON public.user_learning_state
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (char_length(user_id) > 0);

-- ============================================================================
-- OPTION B (Optional Strict Security Hardening — Kinde Third-Party Auth in Supabase):
-- Once you add Kinde (https://qualiadeptlms.kinde.com) under:
--   Supabase Dashboard -> Authentication -> Third-Party Auth -> Add Provider (Kinde)
-- run the block below to enforce strict per-user JWT isolation:
--
-- DROP POLICY IF EXISTS "Allow publishable sync for user_learning_state" ON public.user_learning_state;
-- CREATE POLICY "Users can read own learning state"
--   ON public.user_learning_state FOR SELECT TO authenticated
--   USING ((auth.jwt() ->> 'sub') = user_id);
-- CREATE POLICY "Users can insert own learning state"
--   ON public.user_learning_state FOR INSERT TO authenticated
--   WITH CHECK ((auth.jwt() ->> 'sub') = user_id);
-- CREATE POLICY "Users can update own learning state"
--   ON public.user_learning_state FOR UPDATE TO authenticated
--   USING ((auth.jwt() ->> 'sub') = user_id)
--   WITH CHECK ((auth.jwt() ->> 'sub') = user_id);
-- ============================================================================

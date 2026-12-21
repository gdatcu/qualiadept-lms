-- ============================================================================
-- QualiAdept LMS — Faza 0B: strict RLS on public.user_learning_state
-- Supabase project: uibnmpubdszfpuydefkg  ·  Run in Dashboard -> SQL Editor
--
-- Model (no Kinde workflow / no `role` claim needed):
--   * Supabase -> Authentication -> Third-Party Auth -> Custom OIDC
--     issuer = https://qualiadeptlms.kinde.com  (added 21 Dec 2026, ENABLED)
--   * The site sends the signed-in user's Kinde ACCESS token (supabase.mjs `accessToken`).
--     Supabase verifies its signature; without a `role` claim the request runs as `anon`,
--     but auth.jwt() exposes the VERIFIED claims (iss, sub).
--   * Guests send only the publishable key -> no Kinde iss/sub -> zero rows.
--
-- ⚠️  RUN ONLY AFTER the token-sending build is LIVE on qualiadept.eu and a
--     signed-in user's progress sync is confirmed to work with the Kinde token.
--     Running it earlier = signed-in users stop syncing (no data lost: the local
--     browser state stays the source of truth and re-syncs once auth works).
-- ============================================================================

BEGIN;

-- 0. Remove the old permissive policy (anon + authenticated could read/write EVERY row)
DROP POLICY IF EXISTS "Allow publishable sync for user_learning_state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can read own learning state"   ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can insert own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can update own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Only Kinde-issued tokens"            ON public.user_learning_state;
DROP POLICY IF EXISTS "Kinde user reads own learning state"   ON public.user_learning_state;
DROP POLICY IF EXISTS "Kinde user inserts own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Kinde user updates own learning state" ON public.user_learning_state;

ALTER TABLE public.user_learning_state ENABLE ROW LEVEL SECURITY;

-- 1. Only a VERIFIED Kinde token, and only the row whose user_id = token sub.
--    (upsert ... onConflict user_id needs SELECT + INSERT + UPDATE; no DELETE policy on purpose)
CREATE POLICY "Kinde user reads own learning state"
  ON public.user_learning_state FOR SELECT TO anon, authenticated
  USING (
    (SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com'
    AND user_id = (SELECT auth.jwt() ->> 'sub')
  );

CREATE POLICY "Kinde user inserts own learning state"
  ON public.user_learning_state FOR INSERT TO anon, authenticated
  WITH CHECK (
    (SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com'
    AND user_id = (SELECT auth.jwt() ->> 'sub')
  );

CREATE POLICY "Kinde user updates own learning state"
  ON public.user_learning_state FOR UPDATE TO anon, authenticated
  USING (
    (SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com'
    AND user_id = (SELECT auth.jwt() ->> 'sub')
  )
  WITH CHECK (
    (SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com'
    AND user_id = (SELECT auth.jwt() ->> 'sub')
  );

-- 2. Nobody deletes rows through the public API
REVOKE DELETE, TRUNCATE ON public.user_learning_state FROM anon, authenticated;

COMMIT;

-- ---------------------------------------------------------------------------
-- VERIFY (run after COMMIT)
-- ---------------------------------------------------------------------------
-- a) Expect exactly the 3 "Kinde user ..." policies:
SELECT policyname, roles, cmd, qual, with_check
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'user_learning_state';

-- b) Rows keyed by e-mail instead of the Kinde sub become unreachable for their owner
--    (checked 21 Dec 2026: 0 such rows, all 3 rows are kp_...):
SELECT count(*) AS email_keyed_rows FROM public.user_learning_state WHERE user_id LIKE '%@%';

-- ============================================================================
-- QualiAdept LMS — Faza 0: strict RLS on public.user_learning_state
-- Supabase project: uibnmpubdszfpuydefkg  ·  Run in Dashboard -> SQL Editor
--
-- ⚠️  RUN ONLY AFTER ALL 3 PRE-CONDITIONS ARE TRUE (see GHID_FAZA_0.md):
--   1. Supabase -> Authentication -> Third-Party Auth -> Custom OIDC
--      issuer = https://qualiadeptlms.kinde.com  (added)
--   2. Kinde access tokens contain the claim  "role": "authenticated"
--   3. The site build that sends the Kinde access token (supabase.mjs `accessToken`)
--      is LIVE on qualiadept.eu and a signed-in user's sync still works.
-- Running it earlier = signed-in users stop syncing progress (no data is lost:
-- localStorage stays the source of truth and re-syncs once auth works).
-- ============================================================================

BEGIN;

-- 0. Old permissive policy: anon + authenticated could read/write EVERY row
DROP POLICY IF EXISTS "Allow publishable sync for user_learning_state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can read own learning state"   ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can insert own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can update own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Only Kinde-issued tokens"            ON public.user_learning_state;

ALTER TABLE public.user_learning_state ENABLE ROW LEVEL SECURITY;

-- 1. Each signed-in user sees and writes ONLY their own row (Kinde sub = user_id)
CREATE POLICY "Users can read own learning state"
  ON public.user_learning_state FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.jwt() ->> 'sub'));

CREATE POLICY "Users can insert own learning state"
  ON public.user_learning_state FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.jwt() ->> 'sub'));

CREATE POLICY "Users can update own learning state"
  ON public.user_learning_state FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.jwt() ->> 'sub'))
  WITH CHECK (user_id = (SELECT auth.jwt() ->> 'sub'));

-- 2. Defence in depth: only tokens issued by our Kinde tenant (RESTRICTIVE = AND-ed)
CREATE POLICY "Only Kinde-issued tokens"
  ON public.user_learning_state AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com')
  WITH CHECK ((SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com');

-- 3. Guests (publishable key / anon role) get nothing on this table
REVOKE ALL ON public.user_learning_state FROM anon;

COMMIT;

-- ---------------------------------------------------------------------------
-- VERIFY (run after COMMIT)
-- ---------------------------------------------------------------------------
-- a) Expect exactly 4 policies, none with roles {anon}:
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'user_learning_state';

-- b) Rows saved with an EMAIL instead of the Kinde sub (old fallback) become
--    unreachable for their owner. Check how many exist before/after:
SELECT count(*) AS email_keyed_rows FROM public.user_learning_state WHERE user_id LIKE '%@%';

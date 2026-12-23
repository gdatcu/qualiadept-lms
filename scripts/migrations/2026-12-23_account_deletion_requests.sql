-- ============================================================================
-- QualiAdept — Ștergerea contului (Google Play, sprint item 2) · 23 Dec 2026
-- Supabase project: uibnmpubdszfpuydefkg · Dashboard -> SQL Editor
--
-- Needs Faza 0C step A (article_comments.author_sub, challenge_progress.user_sub) and the
-- Faza 1 entitlements table. The check below stops before changing anything if they are missing.
--
-- 1. account_deletion_requests: written only by the account-deletion-request function
--    (service role). RLS on and no policies, so anon/authenticated can't read or write it.
-- 2. delete_account_data(sub): run by the owner in the SQL editor, never from the site
--    (EXECUTE revoked from anon/authenticated). Deletes the account's rows in every table,
--    marks the request done and forgets its e-mail. Then delete the user in Kinde.
--
-- Handling a request (within 30 days, privacy policy §5):
--   SELECT user_sub, email, lang, requested_at, due_at
--     FROM public.account_deletion_requests WHERE status = 'pending' ORDER BY requested_at;
--   SELECT public.delete_account_data('kp_...');      -- returns the e-mail and the counts
--   Kinde: Users -> the user -> Delete user. Then email the person that it's done.
-- ============================================================================
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'article_comments' AND column_name = 'author_sub')
     OR NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'challenge_progress' AND column_name = 'user_sub')
     OR to_regclass('public.entitlements') IS NULL THEN
    RAISE EXCEPTION 'Run the Faza 0C step A and Faza 1 migrations first';
  END IF;
END $$;

-- 1. Requests
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_sub       text NOT NULL,                 -- Kinde sub, from the verified token
  email          text,                          -- kept only until the deletion is done
  lang           text NOT NULL DEFAULT 'ro' CHECK (lang IN ('ro', 'en')),
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'cancelled')),
  requested_at   timestamptz NOT NULL DEFAULT now(),
  due_at         timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  completed_at   timestamptz,
  deleted_counts jsonb
);

-- One open request per account (a second click returns the first one)
CREATE UNIQUE INDEX IF NOT EXISTS account_deletion_requests_one_open
  ON public.account_deletion_requests (user_sub) WHERE status = 'pending';

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_deletion_requests FROM anon, authenticated;

-- 2. Deleting the data of one account
CREATE OR REPLACE FUNCTION public.delete_account_data(p_sub text, p_email text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_sub    text := btrim(coalesce(p_sub, ''));
  v_email  text := lower(nullif(btrim(coalesce(p_email, '')), ''));
  v_counts jsonb := '{}'::jsonb;
  n        integer;
BEGIN
  IF v_sub = '' THEN
    RAISE EXCEPTION 'p_sub (the Kinde user id) is required';
  END IF;
  IF v_email IS NULL THEN
    SELECT lower(email) INTO v_email
      FROM account_deletion_requests
     WHERE user_sub = v_sub AND status = 'pending'
     LIMIT 1;
  END IF;

  -- Certificates first: they point to the exam attempt and the honor code
  DELETE FROM issued_certificates WHERE user_id = v_sub;
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('issued_certificates', n);

  DELETE FROM certification_exam_attempts WHERE user_id = v_sub;
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('certification_exam_attempts', n);

  DELETE FROM honor_code_acceptances WHERE user_id = v_sub;
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('honor_code_acceptances', n);

  -- Progress: user_id is the Kinde sub, or the e-mail for old rows
  DELETE FROM user_learning_state
   WHERE user_id = v_sub
      OR (v_email IS NOT NULL AND (lower(user_id) = v_email OR lower(user_email) = v_email));
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('user_learning_state', n);

  DELETE FROM challenge_progress
   WHERE user_sub = v_sub
      OR (v_email IS NOT NULL AND lower(user_email) = v_email);
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('challenge_progress', n);

  -- Comments: author_sub since Faza 0C; older comments only if they kept the e-mail
  DELETE FROM article_comments
   WHERE author_sub = v_sub
      OR (v_email IS NOT NULL AND lower(author_email) = v_email);
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('article_comments', n);

  -- PRO access (bmc_webhook_events stays: payment records)
  DELETE FROM entitlements
   WHERE kinde_sub = v_sub
      OR (v_email IS NOT NULL AND email = v_email);
  GET DIAGNOSTICS n = ROW_COUNT; v_counts := v_counts || jsonb_build_object('entitlements', n);

  UPDATE account_deletion_requests
     SET status = 'done', completed_at = now(), email = NULL, deleted_counts = v_counts
   WHERE user_sub = v_sub AND status = 'pending';

  -- Closed requests are proof for 2 years at most (privacy policy §5)
  DELETE FROM account_deletion_requests
   WHERE status <> 'pending' AND requested_at < now() - interval '2 years';

  RETURN jsonb_build_object('email', v_email, 'deleted', v_counts);
END $$;

REVOKE ALL ON FUNCTION public.delete_account_data(text, text) FROM PUBLIC, anon, authenticated;

COMMIT;

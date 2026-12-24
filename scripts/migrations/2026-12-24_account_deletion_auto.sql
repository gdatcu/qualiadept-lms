-- ============================================================================
-- QualiAdept — Ștergerea automată a contului · 24 Dec 2026 (migration 2 for account deletion)
-- Supabase project: uibnmpubdszfpuydefkg · Dashboard -> SQL Editor · safe to run twice
--
-- Needs 2026-12-23_account_deletion_requests.sql. Run this BEFORE deploying the new
-- account-deletion-request function (it writes cancel_token_hash).
--
-- What changes:
-- 1. account_deletion_requests gets cancel_token_hash (SHA-256 of the one-time cancel link,
--    never the token itself), cancelled_at, confirmation_sent_at, held_reason, attempts,
--    last_error and deletion_started_at. New requests are due at the start of the day
--    7 days later (Europe/Bucharest); open requests keep their 30-day date.
-- 2. delete_account_rows(sub, email): the deletes, moved out of delete_account_data, which
--    keeps working as before for the manual way (requests by e-mail).
-- 3. For the daily job in gdatcu/qualiadept-reports (service role only):
--    process_account_deletion(id, dry_run) locks the request and re-checks it is still
--    pending and due in the same transaction, holds it if PRO was bought in the last 14 days,
--    otherwise deletes the data; complete_account_deletion(id) marks it done after Kinde and
--    the e-mail; record_account_deletion_failure(id, error) keeps it pending for a retry.
-- 4. release_account_deletion(id): George releases a held request after the refund check.
--
-- Held requests (PRO bought in the last 14 days, refund check):
--   SELECT id, requested_at, due_at FROM public.account_deletion_requests
--    WHERE status = 'pending' AND held_reason = 'pro_refund_check';
--   SELECT public.release_account_deletion('<id>');   -- deleted at the next daily run
-- ============================================================================
BEGIN;

DO $$
BEGIN
  IF to_regclass('public.account_deletion_requests') IS NULL
     OR to_regprocedure('public.delete_account_data(text, text)') IS NULL THEN
    RAISE EXCEPTION 'Run 2026-12-23_account_deletion_requests.sql first';
  END IF;
END $$;

-- 1. New columns
ALTER TABLE public.account_deletion_requests
  ADD COLUMN IF NOT EXISTS cancel_token_hash    text,
  ADD COLUMN IF NOT EXISTS cancelled_at         timestamptz,
  ADD COLUMN IF NOT EXISTS confirmation_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS held_reason          text,
  ADD COLUMN IF NOT EXISTS attempts             integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_error           text,
  ADD COLUMN IF NOT EXISTS deletion_started_at  timestamptz;

ALTER TABLE public.account_deletion_requests
  DROP CONSTRAINT IF EXISTS account_deletion_requests_held_reason_check;
ALTER TABLE public.account_deletion_requests
  ADD CONSTRAINT account_deletion_requests_held_reason_check
  CHECK (held_reason IS NULL OR held_reason IN ('pro_refund_check', 'released'));

-- The cancel link finds its request by the hash; a hash can open only one request
CREATE UNIQUE INDEX IF NOT EXISTS account_deletion_requests_cancel_token
  ON public.account_deletion_requests (cancel_token_hash) WHERE cancel_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS account_deletion_requests_due
  ON public.account_deletion_requests (due_at) WHERE status = 'pending';

-- Start of the day, 7 days after p_from, in Romanian time (24 Dec 13:00 -> 31 Dec 00:00)
CREATE OR REPLACE FUNCTION public.account_deletion_due(p_from timestamptz DEFAULT now())
RETURNS timestamptz
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT (date_trunc('day', p_from AT TIME ZONE 'Europe/Bucharest') + interval '7 days') AT TIME ZONE 'Europe/Bucharest'
$$;

ALTER TABLE public.account_deletion_requests
  ALTER COLUMN due_at SET DEFAULT public.account_deletion_due(now());

-- 2. The deletes for one account (counts per table). Same rules as on 23 Dec.
CREATE OR REPLACE FUNCTION public.delete_account_rows(p_sub text, p_email text DEFAULT NULL)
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

  RETURN v_counts;
END $$;

-- The manual way (requests by e-mail) keeps its name and result
CREATE OR REPLACE FUNCTION public.delete_account_data(p_sub text, p_email text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_sub    text := btrim(coalesce(p_sub, ''));
  v_email  text := lower(nullif(btrim(coalesce(p_email, '')), ''));
  v_counts jsonb;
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

  v_counts := delete_account_rows(v_sub, v_email);

  UPDATE account_deletion_requests
     SET status = 'done', completed_at = now(), email = NULL, cancel_token_hash = NULL,
         deleted_counts = v_counts
   WHERE user_sub = v_sub AND status = 'pending';

  -- Closed requests are proof for 2 years at most (privacy policy §5)
  DELETE FROM account_deletion_requests
   WHERE status <> 'pending' AND requested_at < now() - interval '2 years';

  RETURN jsonb_build_object('email', v_email, 'deleted', v_counts);
END $$;

-- 3. The daily job, one request at a time
CREATE OR REPLACE FUNCTION public.process_account_deletion(p_id uuid, p_dry_run boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  r        account_deletion_requests%ROWTYPE;
  v_pro    timestamptz;
  v_held   timestamptz;
  v_counts jsonb;
BEGIN
  -- Lock the request: a cancel at the same moment waits, then finds deletion_started_at set
  SELECT * INTO r FROM account_deletion_requests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR r.status <> 'pending' THEN
    RETURN jsonb_build_object('result', 'skipped', 'reason', 'not_pending');
  END IF;
  IF r.due_at > now() THEN
    RETURN jsonb_build_object('result', 'skipped', 'reason', 'not_due');
  END IF;
  IF r.held_reason = 'pro_refund_check' THEN
    RETURN jsonb_build_object('result', 'skipped', 'reason', 'held');
  END IF;

  -- PRO bought in the last 14 days: George checks the refund first (held at most until day 30)
  IF r.held_reason IS NULL AND r.deletion_started_at IS NULL THEN
    SELECT max(e.granted_at) INTO v_pro
      FROM entitlements e
     WHERE e.source = 'bmc'
       AND e.revoked_at IS NULL
       AND e.granted_at > now() - interval '14 days'
       AND (e.kinde_sub = r.user_sub OR (r.email IS NOT NULL AND e.email = lower(r.email)));
    IF v_pro IS NOT NULL THEN
      v_held := greatest(r.due_at, r.requested_at + interval '30 days');
      IF NOT p_dry_run THEN
        UPDATE account_deletion_requests
           SET held_reason = 'pro_refund_check', due_at = v_held
         WHERE id = p_id;
      END IF;
      RETURN jsonb_build_object('result', 'held', 'dry_run', p_dry_run, 'pro_granted_at', v_pro, 'due_at', v_held);
    END IF;
  END IF;

  IF p_dry_run THEN
    -- Delete inside a block, then undo it: the counts stay, every row comes back
    BEGIN
      v_counts := delete_account_rows(r.user_sub, r.email);
      RAISE EXCEPTION 'dry run' USING ERRCODE = 'QA001';
    EXCEPTION WHEN SQLSTATE 'QA001' THEN
      NULL;
    END;
    RETURN jsonb_build_object('result', 'would_delete', 'dry_run', true, 'deleted', v_counts);
  END IF;

  UPDATE account_deletion_requests
     SET deletion_started_at = coalesce(deletion_started_at, now())
   WHERE id = p_id;
  v_counts := delete_account_rows(r.user_sub, r.email);
  UPDATE account_deletion_requests
     SET deleted_counts = coalesce(deleted_counts, v_counts)
   WHERE id = p_id;

  -- user_sub and email go only to the job (Kinde delete, last e-mail), never to its logs
  RETURN jsonb_build_object('result', 'deleted', 'dry_run', false, 'user_sub', r.user_sub,
    'email', r.email, 'lang', r.lang, 'requested_at', r.requested_at, 'deleted', v_counts);
END $$;

-- After Kinde deleted the user and the "account deleted" e-mail went out
CREATE OR REPLACE FUNCTION public.complete_account_deletion(p_id uuid, p_counts jsonb DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_done boolean;
BEGIN
  UPDATE account_deletion_requests
     SET status = 'done', completed_at = now(), email = NULL, cancel_token_hash = NULL,
         last_error = NULL, deleted_counts = coalesce(deleted_counts, p_counts)
   WHERE id = p_id AND status = 'pending' AND deletion_started_at IS NOT NULL;
  v_done := FOUND;

  DELETE FROM account_deletion_requests
   WHERE status <> 'pending' AND requested_at < now() - interval '2 years';

  RETURN v_done;
END $$;

-- A failed step: the request stays pending and the next run tries again
CREATE OR REPLACE FUNCTION public.record_account_deletion_failure(p_id uuid, p_error text)
RETURNS integer
LANGUAGE sql
SET search_path = public
AS $$
  UPDATE account_deletion_requests
     SET attempts = attempts + 1, last_error = left(coalesce(p_error, 'ERROR'), 200)
   WHERE id = p_id AND status = 'pending'
  RETURNING attempts
$$;

-- 4. George, after the refund check of a held request
CREATE OR REPLACE FUNCTION public.release_account_deletion(p_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  UPDATE account_deletion_requests
     SET held_reason = 'released', due_at = least(due_at, now())
   WHERE id = p_id AND status = 'pending' AND held_reason = 'pro_refund_check';
  RETURN FOUND;
END $$;

-- None of this can be called from the site; the job uses the service role
REVOKE ALL ON FUNCTION public.account_deletion_due(timestamptz) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_account_rows(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_account_data(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_account_deletion(uuid, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_account_deletion(uuid, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_account_deletion_failure(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_account_deletion(uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.account_deletion_due(timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_account_rows(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.process_account_deletion(uuid, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_account_deletion(uuid, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_account_deletion_failure(uuid, text) TO service_role;

COMMIT;

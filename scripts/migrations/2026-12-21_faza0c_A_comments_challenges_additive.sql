-- ============================================================================
-- QualiAdept LMS — Faza 0C · PASUL A (aditiv, sigur cu site-ul actual)
-- Supabase project: uibnmpubdszfpuydefkg · Dashboard -> SQL Editor
-- Adaugă coloane, trigger și funcții RPC. NU închide încă nimic:
-- site-ul vechi și cel nou funcționează amândouă după acest pas.
-- ============================================================================
BEGIN;

-- 1. Coloane noi pentru identitate verificată (Kinde sub)
ALTER TABLE public.article_comments   ADD COLUMN IF NOT EXISTS author_sub text;
ALTER TABLE public.challenge_progress ADD COLUMN IF NOT EXISTS user_sub   text;

-- 2. La fiecare comentariu nou, baza de date decide câmpurile de identitate
--    (clientul nu mai poate falsifica „✓ Student”, like-uri sau e-mailul)
CREATE OR REPLACE FUNCTION public.article_comments_set_identity()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  v_iss text := auth.jwt() ->> 'iss';
  v_sub text := auth.jwt() ->> 'sub';
BEGIN
  IF v_iss = 'https://qualiadeptlms.kinde.com' AND v_sub IS NOT NULL THEN
    NEW.author_sub  := v_sub;
    NEW.is_verified := true;
  ELSE
    NEW.author_sub  := NULL;
    NEW.is_verified := false;
  END IF;
  NEW.author_email := '';
  NEW.likes        := 0;
  NEW.created_at   := now();
  NEW.author := left(btrim(coalesce(NEW.author, '')), 80);
  IF position('@' in NEW.author) > 0 THEN
    NEW.author := split_part(NEW.author, '@', 1);   -- niciodată e-mail ca nume public
  END IF;
  IF NEW.author = '' THEN NEW.author := 'Cititor Anonim'; END IF;
  NEW.text := left(NEW.text, 2000);
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_article_comments_set_identity ON public.article_comments;
CREATE TRIGGER trg_article_comments_set_identity
  BEFORE INSERT ON public.article_comments
  FOR EACH ROW EXECUTE FUNCTION public.article_comments_set_identity();

-- 3. Like / unlike: doar ±1, fără UPDATE direct pe tabel
CREATE OR REPLACE FUNCTION public.change_comment_likes(p_comment_id uuid, p_delta integer)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.article_comments
     SET likes = greatest(0, likes + CASE WHEN p_delta < 0 THEN -1 ELSE 1 END)
   WHERE id = p_comment_id
  RETURNING likes;
$$;
REVOKE ALL ON FUNCTION public.change_comment_likes(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.change_comment_likes(uuid, integer) TO anon, authenticated;

-- 4. Progres provocări Python: scriere prin RPC (tabelul devine privat în Pasul B)
CREATE OR REPLACE FUNCTION public.record_challenge_progress(
  p_challenge_id text, p_visitor_id text, p_status text,
  p_code text, p_title text, p_duration_ms integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub text := CASE WHEN auth.jwt() ->> 'iss' = 'https://qualiadeptlms.kinde.com' THEN auth.jwt() ->> 'sub' END;
BEGIN
  IF p_challenge_id IS NULL OR p_visitor_id IS NULL
     OR length(p_challenge_id) > 200 OR length(p_visitor_id) > 100 THEN
    RAISE EXCEPTION 'invalid challenge progress input';
  END IF;
  INSERT INTO public.challenge_progress
    (challenge_id, visitor_id, user_sub, status, code_snippet, title, duration_ms, updated_at)
  VALUES
    (p_challenge_id, p_visitor_id, v_sub,
     CASE WHEN p_status = 'completed' THEN 'completed' ELSE 'in_progress' END,
     left(p_code, 4000), left(coalesce(p_title, p_challenge_id), 300),
     greatest(0, coalesce(p_duration_ms, 0)), now())
  ON CONFLICT (visitor_id, challenge_id) DO UPDATE SET
     user_sub     = coalesce(EXCLUDED.user_sub, public.challenge_progress.user_sub),
     status       = EXCLUDED.status,
     code_snippet = EXCLUDED.code_snippet,
     title        = EXCLUDED.title,
     duration_ms  = EXCLUDED.duration_ms,
     updated_at   = now();
END $$;
REVOKE ALL ON FUNCTION public.record_challenge_progress(text, text, text, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_challenge_progress(text, text, text, text, text, integer) TO anon, authenticated;

COMMIT;

-- VERIFICARE
SELECT proname FROM pg_proc WHERE proname IN ('article_comments_set_identity','change_comment_likes','record_challenge_progress');

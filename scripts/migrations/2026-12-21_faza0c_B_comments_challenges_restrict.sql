-- ============================================================================
-- QualiAdept LMS — Faza 0C · PASUL B (restrictiv)
-- ⚠️ Rulează DOAR după ce build-ul cu supabase.mjs / ArticleInteractions.vue /
--    challengeProgress.mjs din Faza 0C e LIVE pe qualiadept.eu (altfel comentariile
--    vechi cu select('*') nu se mai încarcă).
-- ============================================================================
BEGIN;

-- ---------- article_comments ----------
DROP POLICY IF EXISTS "Allow public read on article_comments"   ON public.article_comments;
DROP POLICY IF EXISTS "Allow public insert on article_comments" ON public.article_comments;
DROP POLICY IF EXISTS "Allow public update on article_comments" ON public.article_comments;
DROP POLICY IF EXISTS "Allow public delete on article_comments" ON public.article_comments;
DROP POLICY IF EXISTS "Anyone reads comments"            ON public.article_comments;
DROP POLICY IF EXISTS "Anyone posts a comment"           ON public.article_comments;
DROP POLICY IF EXISTS "Kinde author deletes own comment" ON public.article_comments;

CREATE POLICY "Anyone reads comments"
  ON public.article_comments FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone posts a comment"
  ON public.article_comments FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(text) BETWEEN 1 AND 2000 AND char_length(article_id) BETWEEN 1 AND 200);

CREATE POLICY "Kinde author deletes own comment"
  ON public.article_comments FOR DELETE TO anon, authenticated
  USING (
    (SELECT auth.jwt() ->> 'iss') = 'https://qualiadeptlms.kinde.com'
    AND author_sub IS NOT NULL
    AND author_sub = (SELECT auth.jwt() ->> 'sub')
  );

-- Privilegii pe coloane: author_email nu mai e citibil public; nimeni nu mai editează
REVOKE ALL ON public.article_comments FROM anon, authenticated;
GRANT SELECT (id, article_id, author, author_sub, text, is_verified, likes, created_at) ON public.article_comments TO anon, authenticated;
GRANT INSERT (article_id, author, text) ON public.article_comments TO anon, authenticated;
GRANT DELETE ON public.article_comments TO anon, authenticated;

-- ---------- challenge_progress ----------
DROP POLICY IF EXISTS "Allow public read on challenge_progress"   ON public.challenge_progress;
DROP POLICY IF EXISTS "Allow public insert on challenge_progress" ON public.challenge_progress;
DROP POLICY IF EXISTS "Allow public update on challenge_progress" ON public.challenge_progress;
REVOKE ALL ON public.challenge_progress FROM anon, authenticated;
-- (fără politici și fără privilegii = închis pentru API-ul public; scrierea merge prin RPC)

COMMIT;

-- VERIFICARE
SELECT tablename, policyname, cmd FROM pg_policies
 WHERE schemaname='public' AND tablename IN ('article_comments','challenge_progress')
 ORDER BY 1,2;

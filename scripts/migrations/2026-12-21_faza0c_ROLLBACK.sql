-- ROLLBACK Faza 0C · Pasul B — readuce politicile publice vechi (NESIGUR, doar ca să deblochezi site-ul)
BEGIN;
DROP POLICY IF EXISTS "Anyone reads comments"            ON public.article_comments;
DROP POLICY IF EXISTS "Anyone posts a comment"           ON public.article_comments;
DROP POLICY IF EXISTS "Kinde author deletes own comment" ON public.article_comments;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.article_comments   TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE         ON public.challenge_progress TO anon, authenticated;
CREATE POLICY "Allow public read on article_comments"   ON public.article_comments FOR SELECT USING (true);
CREATE POLICY "Allow public insert on article_comments" ON public.article_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on article_comments" ON public.article_comments FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on article_comments" ON public.article_comments FOR DELETE USING (true);
CREATE POLICY "Allow public read on challenge_progress"   ON public.challenge_progress FOR SELECT USING (true);
CREATE POLICY "Allow public insert on challenge_progress" ON public.challenge_progress FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on challenge_progress" ON public.challenge_progress FOR UPDATE USING (true);
COMMIT;

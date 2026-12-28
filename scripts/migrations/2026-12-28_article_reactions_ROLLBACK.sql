-- ROLLBACK reacții la articole (2026-12-28)
-- Pasul B — readuce politicile publice vechi (NESIGUR: identificatori publici + ștergere publică;
-- doar ca să deblochezi site-ul, dacă build-ul nou nu e live).
BEGIN;
GRANT SELECT, INSERT, DELETE ON public.article_reactions TO anon, authenticated;
DROP POLICY IF EXISTS "Allow public read on article_reactions"   ON public.article_reactions;
DROP POLICY IF EXISTS "Allow public insert on article_reactions" ON public.article_reactions;
DROP POLICY IF EXISTS "Allow public delete on article_reactions" ON public.article_reactions;
CREATE POLICY "Allow public read on article_reactions"   ON public.article_reactions FOR SELECT USING (true);
CREATE POLICY "Allow public insert on article_reactions" ON public.article_reactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete on article_reactions" ON public.article_reactions FOR DELETE USING (true);
ALTER PUBLICATION supabase_realtime ADD TABLE public.article_reactions;
COMMIT;

-- Pasul A — doar dacă vrei să scoți și RPC-urile (după rollback-ul Pasului B):
-- DROP FUNCTION IF EXISTS public.toggle_article_reaction(text, text, text);
-- DROP FUNCTION IF EXISTS public.get_article_reactions(text, text);

-- ============================================================================
-- QualiAdept — Reacții la articole · PASUL B (restrictiv)
-- ⚠️ Rulează DOAR după ce build-ul cu supabase.mjs din acest PR e LIVE pe qualiadept.eu
--    (altfel site-ul vechi, care citește tabelul direct, nu mai vede reacțiile).
-- După acest pas: tabelul nu mai e accesibil prin API-ul public; reacțiile merg
-- doar prin get_article_reactions / toggle_article_reaction (Pasul A).
-- service_role (backup-ul din qualiadept-reports) nu e afectat.
-- ============================================================================
BEGIN;

DROP POLICY IF EXISTS "Allow public read on article_reactions"   ON public.article_reactions;
DROP POLICY IF EXISTS "Allow public insert on article_reactions" ON public.article_reactions;
DROP POLICY IF EXISTS "Allow public delete on article_reactions" ON public.article_reactions;

-- fără politici și fără privilegii = închis pentru API-ul public (RLS rămâne activ)
REVOKE ALL ON public.article_reactions FROM anon, authenticated;

-- Actualizările live ale reacțiilor nu mai pot ajunge la vizitatori fără drept de citire,
-- iar evenimentele ar conține rândul întreg (cu identificatorul): tabelul iese din Realtime.
-- Doar dacă e încă în publicație, ca pasul să poată fi rulat din nou fără eroare.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'article_reactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime DROP TABLE public.article_reactions;
  END IF;
END $$;

COMMIT;

-- VERIFICARE (doar citire): 0 politici, fără drepturi pentru anon/authenticated, nu e în Realtime
SELECT
  (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'article_reactions') AS policies,
  (SELECT string_agg(DISTINCT grantee, ',') FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND table_name = 'article_reactions'
      AND grantee IN ('anon', 'authenticated')) AS public_grants,
  (SELECT count(*) FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'article_reactions') AS in_realtime;

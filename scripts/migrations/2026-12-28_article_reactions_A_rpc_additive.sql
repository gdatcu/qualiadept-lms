-- ============================================================================
-- QualiAdept — Reacții la articole · PASUL A (aditiv, sigur cu site-ul actual)
-- Supabase project: uibnmpubdszfpuydefkg · Dashboard -> SQL Editor
-- Adaugă 2 funcții RPC. NU închide încă nimic: site-ul vechi (citește tabelul)
-- și cel nou (folosește RPC-urile) funcționează amândouă după acest pas.
-- De ce: politicile publice pe article_reactions lasă pe oricine cu cheia publică
-- să citească identificatorii tuturor vizitatorilor și să șteargă orice reacție.
-- ============================================================================
BEGIN;

-- 1. Citire: doar numărul de reacții pe emoji + reacțiile vizitatorului care întreabă.
--    Identificatorii altor vizitatori nu ies niciodată din baza de date.
CREATE OR REPLACE FUNCTION public.get_article_reactions(p_article_id text, p_visitor_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_article_id IS NULL OR length(p_article_id) NOT BETWEEN 1 AND 200
     OR length(p_visitor_id) > 100 THEN
    RAISE EXCEPTION 'invalid reaction input' USING ERRCODE = '22023';
  END IF;
  RETURN (
    SELECT jsonb_build_object(
      'counts', jsonb_build_object(
        'like',   count(*) FILTER (WHERE reaction_id = 'like'),
        'heart',  count(*) FILTER (WHERE reaction_id = 'heart'),
        'rocket', count(*) FILTER (WHERE reaction_id = 'rocket'),
        'bulb',   count(*) FILTER (WHERE reaction_id = 'bulb'),
        'fire',   count(*) FILTER (WHERE reaction_id = 'fire')),
      'mine', coalesce(
        jsonb_agg(DISTINCT reaction_id) FILTER (WHERE p_visitor_id IS NOT NULL AND user_identifier = p_visitor_id),
        '[]'::jsonb))
      FROM public.article_reactions
     WHERE article_id = p_article_id
  );
END $$;
REVOKE ALL ON FUNCTION public.get_article_reactions(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_article_reactions(text, text) TO anon, authenticated;

-- 2. Pune / retrage o reacție: doar pentru identificatorul trimis, doar cele 5 emoji.
--    Nimeni nu mai poate șterge reacțiile altcuiva (sau toate odată).
CREATE OR REPLACE FUNCTION public.toggle_article_reaction(p_article_id text, p_reaction_id text, p_visitor_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_deleted integer;
BEGIN
  IF p_article_id IS NULL OR length(p_article_id) NOT BETWEEN 1 AND 200
     OR p_reaction_id IS NULL OR p_reaction_id NOT IN ('like', 'heart', 'rocket', 'bulb', 'fire')
     OR p_visitor_id IS NULL OR length(p_visitor_id) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'invalid reaction input' USING ERRCODE = '22023';
  END IF;

  DELETE FROM public.article_reactions
   WHERE article_id = p_article_id
     AND reaction_id = p_reaction_id
     AND user_identifier = p_visitor_id;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF v_deleted > 0 THEN
    RETURN jsonb_build_object('active', false);
  END IF;

  INSERT INTO public.article_reactions (article_id, reaction_id, user_identifier)
  VALUES (p_article_id, p_reaction_id, p_visitor_id)
  ON CONFLICT (article_id, reaction_id, user_identifier) DO NOTHING;
  RETURN jsonb_build_object('active', true);
END $$;
REVOKE ALL ON FUNCTION public.toggle_article_reaction(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.toggle_article_reaction(text, text, text) TO anon, authenticated;

COMMIT;

-- VERIFICARE (doar citire)
SELECT proname, prosecdef FROM pg_proc
 WHERE pronamespace = 'public'::regnamespace
   AND proname IN ('get_article_reactions', 'toggle_article_reaction');

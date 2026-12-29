import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const read = (p) => fs.readFileSync(path.join(process.cwd(), p), 'utf8')
const A = 'scripts/migrations/2026-12-28_article_reactions_A_rpc_additive.sql'
const B = 'scripts/migrations/2026-12-28_article_reactions_B_restrict.sql'
const ROLLBACK = 'scripts/migrations/2026-12-28_article_reactions_ROLLBACK.sql'

// 28 Dec 2026: the public policies on article_reactions let anyone read every visitor identifier and
// delete any reaction. Step A adds the RPCs, step B closes the table to the public API.
describe('Layer 4 — article reactions: visitor identifiers stay in the database', () => {
  it('step A: both RPCs are SECURITY DEFINER with a fixed search_path, callable only by anon/authenticated', () => {
    const sql = read(A)
    for (const [fn, args] of [['get_article_reactions', 'text, text'], ['toggle_article_reaction', 'text, text, text']]) {
      expect(sql).toMatch(new RegExp(`CREATE OR REPLACE FUNCTION public\\.${fn}\\([^)]*\\)\\s*RETURNS jsonb[^$]*SECURITY DEFINER SET search_path = public`))
      expect(sql).toContain(`REVOKE ALL ON FUNCTION public.${fn}(${args}) FROM PUBLIC;`)
      expect(sql).toContain(`GRANT EXECUTE ON FUNCTION public.${fn}(${args}) TO anon, authenticated;`)
    }
    expect(sql).toContain("p_reaction_id NOT IN ('like', 'heart', 'rocket', 'bulb', 'fire')")
    // the read RPC returns counts and the caller's own list, never the identifier column
    const read_fn = sql.slice(sql.indexOf('get_article_reactions'), sql.indexOf('toggle_article_reaction'))
    expect(read_fn).not.toMatch(/'user_identifier'|jsonb_agg\(\s*user_identifier/)
    // step A changes no policy or grant on the table
    expect(sql).not.toMatch(/DROP POLICY|REVOKE ALL ON public\.article_reactions|ALTER PUBLICATION/)
  })

  it('step B: drops the 3 public policies, revokes the table from the public API and leaves Realtime', () => {
    const sql = read(B)
    for (const name of ['read', 'insert', 'delete']) {
      expect(sql).toMatch(new RegExp(`DROP POLICY IF EXISTS "Allow public ${name} on article_reactions"\\s+ON public\\.article_reactions;`))
    }
    expect(sql).toContain('REVOKE ALL ON public.article_reactions FROM anon, authenticated;')
    expect(sql).toContain('ALTER PUBLICATION supabase_realtime DROP TABLE public.article_reactions;')
    // re-runnable: the table leaves the publication only while it is still in it (PR #37 review)
    expect(sql.match(/ALTER PUBLICATION/g)).toHaveLength(1)
    expect(sql).toMatch(/IF EXISTS \(\s*SELECT 1 FROM pg_publication_tables\s+WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'article_reactions'\s*\)\s*THEN\s+ALTER PUBLICATION supabase_realtime DROP TABLE public\.article_reactions;\s+END IF;/)
    expect(sql).not.toMatch(/CREATE POLICY/)
  })

  it('a rollback exists and the site code no longer reads the table', () => {
    expect(read(ROLLBACK)).toContain('CREATE POLICY "Allow public read on article_reactions"')
    const client = read('.vitepress/theme/supabase.mjs')
    expect(client).not.toContain("from('article_reactions')")
    expect(client).not.toContain("table: 'article_reactions'")
    expect(client).toContain("rpc('get_article_reactions'")
    expect(client).toContain("rpc('toggle_article_reaction'")
    // the original setup script would reopen the tables if re-run
    expect(read('supabase_schema.sql')).toMatch(/^-- =+\n-- ⚠️ DO NOT RE-RUN ON PRODUCTION/)
  })
})

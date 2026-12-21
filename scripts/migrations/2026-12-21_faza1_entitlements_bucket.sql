-- ============================================================================
-- QualiAdept LMS — Faza 1 · Acces premium real (entitlements + bucket privat)
-- Supabase project: uibnmpubdszfpuydefkg · Dashboard -> SQL Editor
-- Aditiv: nu schimbă nimic pentru site-ul actual.
-- ============================================================================
BEGIN;

-- 1. Cursurile premium și codurile Kinde (cursuri_accesibile) care le deblochează
CREATE TABLE IF NOT EXISTS public.premium_courses (
  slug         text PRIMARY KEY,
  access_codes text[] NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- 2. Produsele Buy Me a Coffee (extras) -> curs
CREATE TABLE IF NOT EXISTS public.premium_products (
  bmc_extra_id bigint PRIMARY KEY,
  course_slug  text NOT NULL REFERENCES public.premium_courses(slug) ON UPDATE CASCADE,
  label        text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- 3. Cine are acces la ce (cumpărare BMC, acordare manuală, migrare)
CREATE TABLE IF NOT EXISTS public.entitlements (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email       text NOT NULL,
  kinde_sub   text,
  course_slug text NOT NULL REFERENCES public.premium_courses(slug) ON UPDATE CASCADE,
  source      text NOT NULL CHECK (source IN ('bmc', 'manual', 'kinde_legacy')),
  source_ref  text NOT NULL DEFAULT '',
  granted_at  timestamptz NOT NULL DEFAULT now(),
  revoked_at  timestamptz,
  note        text,
  CONSTRAINT entitlements_unique UNIQUE (course_slug, email, source, source_ref),
  CONSTRAINT entitlements_email_lower CHECK (email = lower(email))
);
CREATE INDEX IF NOT EXISTS idx_entitlements_email ON public.entitlements (email) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_entitlements_sub   ON public.entitlements (kinde_sub) WHERE revoked_at IS NULL;

-- 4. Jurnal webhook BMC (audit + idempotență)
CREATE TABLE IF NOT EXISTS public.bmc_webhook_events (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_type     text NOT NULL,
  transaction_id text,
  live_mode      boolean,
  supporter_email text,
  extra_ids      bigint[],
  outcome        text NOT NULL,
  payload        jsonb NOT NULL,
  received_at    timestamptz NOT NULL DEFAULT now()
);

-- 5. Totul e privat: doar funcțiile de pe server (service role) citesc/scriu
ALTER TABLE public.premium_courses    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.premium_products   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlements       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bmc_webhook_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.premium_courses, public.premium_products, public.entitlements, public.bmc_webhook_events FROM anon, authenticated;

-- 6. Date inițiale
INSERT INTO public.premium_courses (slug, access_codes)
VALUES ('typescript-playwright', ARRAY['ts', 'ts_premium', 'typescript-playwright'])
ON CONFLICT (slug) DO UPDATE SET access_codes = EXCLUDED.access_codes;

-- Produsul din shop folosit acum pe site (shopUrl .../e/605998)
INSERT INTO public.premium_products (bmc_extra_id, course_slug, label)
VALUES (605998, 'typescript-playwright', 'Testare Automată: TypeScript & Playwright (PRO)')
ON CONFLICT (bmc_extra_id) DO NOTHING;

-- 7. Bucket privat pentru lecțiile randate (HTML) și PDF-uri
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('premium-lessons', 'premium-lessons', false, 52428800)
ON CONFLICT (id) DO UPDATE SET public = false;

COMMIT;

-- VERIFICARE
SELECT 'courses' AS t, count(*) FROM public.premium_courses
UNION ALL SELECT 'products', count(*) FROM public.premium_products
UNION ALL SELECT 'bucket_private', count(*) FROM storage.buckets WHERE id = 'premium-lessons' AND public = false;

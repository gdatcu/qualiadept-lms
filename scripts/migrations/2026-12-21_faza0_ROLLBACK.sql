-- ROLLBACK Faza 0B — restores the previous permissive policy (INSECURE: use only to unblock sync)
BEGIN;
DROP POLICY IF EXISTS "Kinde user reads own learning state"   ON public.user_learning_state;
DROP POLICY IF EXISTS "Kinde user inserts own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Kinde user updates own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can read own learning state"   ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can insert own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Users can update own learning state" ON public.user_learning_state;
DROP POLICY IF EXISTS "Only Kinde-issued tokens"            ON public.user_learning_state;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_learning_state TO anon, authenticated;
CREATE POLICY "Allow publishable sync for user_learning_state"
  ON public.user_learning_state FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (char_length(user_id) > 0);
COMMIT;

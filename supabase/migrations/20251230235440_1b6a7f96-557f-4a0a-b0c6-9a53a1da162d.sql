-- Drop and recreate the SELECT policy for goals (the permissive one was dropped, but we need to ensure admin-only SELECT exists)
DROP POLICY IF EXISTS "Admins can view goals" ON public.goals;

CREATE POLICY "Admins can view goals" ON public.goals
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
-- Add explicit restrictive policies for user_roles to prevent privilege escalation
-- Only admins can insert/update/delete roles (via database functions, not direct access)
CREATE POLICY "No direct role inserts" ON public.user_roles
  FOR INSERT WITH CHECK (false);

CREATE POLICY "No direct role updates" ON public.user_roles
  FOR UPDATE USING (false);

CREATE POLICY "No direct role deletes" ON public.user_roles
  FOR DELETE USING (false);

-- Add delete policy for profiles - only admins can delete profiles
CREATE POLICY "Admins can delete profiles" ON public.profiles
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));
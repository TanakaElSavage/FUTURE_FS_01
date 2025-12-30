-- Drop the overly permissive public read policy
DROP POLICY IF EXISTS "Anyone can view settings" ON public.site_settings;

-- Create a policy that only allows admins to view all settings
CREATE POLICY "Only admins can view settings"
ON public.site_settings
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create a secure function to return public-safe contact information
-- This returns only the info that's meant to be displayed on the public site
CREATE OR REPLACE FUNCTION public.get_public_contact_info()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT jsonb_build_object(
        'email', value->>'email',
        'location', value->>'location', 
        'github', value->>'github',
        'linkedin', value->>'linkedin',
        'instagram', value->>'instagram',
        'facebook', value->>'facebook'
      )
      FROM site_settings
      WHERE key = 'contact_info'
    ),
    '{}'::jsonb
  )
$$;

-- Create a secure function to return public about info
CREATE OR REPLACE FUNCTION public.get_public_about_info()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT value
      FROM site_settings
      WHERE key = 'about_info'
    ),
    '{}'::jsonb
  )
$$;

-- Grant execute permission on these functions to anonymous and authenticated users
GRANT EXECUTE ON FUNCTION public.get_public_contact_info() TO anon;
GRANT EXECUTE ON FUNCTION public.get_public_contact_info() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_about_info() TO anon;
GRANT EXECUTE ON FUNCTION public.get_public_about_info() TO authenticated;
-- Add DELETE policy for admins on site_settings
CREATE POLICY "Admins can delete settings" 
ON public.site_settings 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));
-- Create applications table for tracking internships, fellowships, etc.
CREATE TABLE public.applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  opportunity_name TEXT NOT NULL,
  organization TEXT NOT NULL,
  opportunity_type TEXT NOT NULL DEFAULT 'Internship',
  description TEXT,
  application_url TEXT,
  deadline DATE,
  applied_date DATE,
  status TEXT NOT NULL DEFAULT 'Pending',
  response_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Only admins can view applications (private data)
CREATE POLICY "Only admins can view applications"
ON public.applications
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Only admins can insert applications
CREATE POLICY "Admins can insert applications"
ON public.applications
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Only admins can update applications
CREATE POLICY "Admins can update applications"
ON public.applications
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Only admins can delete applications
CREATE POLICY "Admins can delete applications"
ON public.applications
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_applications_updated_at
BEFORE UPDATE ON public.applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
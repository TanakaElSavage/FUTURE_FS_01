-- Create education table
CREATE TABLE public.education (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_name TEXT NOT NULL,
  degree TEXT,
  field_of_study TEXT,
  start_date TEXT,
  end_date TEXT,
  description TEXT,
  certificates TEXT[] DEFAULT '{}',
  transcripts TEXT[] DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create certificates table (for online courses, etc.)
CREATE TABLE public.certificates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  issuing_organization TEXT NOT NULL,
  issue_date TEXT,
  expiry_date TEXT,
  credential_id TEXT,
  credential_url TEXT,
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add media_urls column to volunteer_work for pictures and videos
ALTER TABLE public.volunteer_work ADD COLUMN IF NOT EXISTS media_urls TEXT[] DEFAULT '{}';

-- Enable RLS on new tables
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for education (public read, admin write)
CREATE POLICY "Education viewable by everyone"
  ON public.education
  FOR SELECT
  USING (true);

CREATE POLICY "Education modifiable by admins"
  ON public.education
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Create RLS policies for certificates (public read, admin write)
CREATE POLICY "Certificates viewable by everyone"
  ON public.certificates
  FOR SELECT
  USING (true);

CREATE POLICY "Certificates modifiable by admins"
  ON public.certificates
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Add update trigger for education
CREATE TRIGGER update_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add update trigger for certificates
CREATE TRIGGER update_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for sorting
CREATE INDEX idx_education_sort_order ON public.education(sort_order);
CREATE INDEX idx_certificates_sort_order ON public.certificates(sort_order);
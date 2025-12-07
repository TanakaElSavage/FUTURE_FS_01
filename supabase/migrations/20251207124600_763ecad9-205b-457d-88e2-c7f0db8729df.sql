-- Create volunteer_work table
CREATE TABLE public.volunteer_work (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization TEXT NOT NULL,
  role TEXT,
  description TEXT,
  start_date TEXT,
  end_date TEXT,
  impact TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.volunteer_work ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view volunteer_work" ON public.volunteer_work
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert volunteer_work" ON public.volunteer_work
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update volunteer_work" ON public.volunteer_work
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete volunteer_work" ON public.volunteer_work
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Create work_experience table
CREATE TABLE public.work_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  description TEXT,
  start_date TEXT,
  end_date TEXT,
  location TEXT,
  skills TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view work_experience" ON public.work_experience
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert work_experience" ON public.work_experience
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update work_experience" ON public.work_experience
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete work_experience" ON public.work_experience
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Add triggers for updated_at
CREATE TRIGGER update_volunteer_work_updated_at
  BEFORE UPDATE ON public.volunteer_work
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_work_experience_updated_at
  BEFORE UPDATE ON public.work_experience
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
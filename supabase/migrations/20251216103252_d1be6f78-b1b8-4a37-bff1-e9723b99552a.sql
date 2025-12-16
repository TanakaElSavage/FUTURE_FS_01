-- Create languages table with fluency levels
CREATE TABLE public.languages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  fluency_level TEXT NOT NULL DEFAULT 'Intermediate',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;

-- RLS policies for languages
CREATE POLICY "Anyone can view languages" ON public.languages FOR SELECT USING (true);
CREATE POLICY "Admins can insert languages" ON public.languages FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update languages" ON public.languages FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete languages" ON public.languages FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Create interests table
CREATE TABLE public.interests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

-- RLS policies for interests
CREATE POLICY "Anyone can view interests" ON public.interests FOR SELECT USING (true);
CREATE POLICY "Admins can insert interests" ON public.interests FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update interests" ON public.interests FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete interests" ON public.interests FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default languages
INSERT INTO public.languages (name, fluency_level, sort_order) VALUES
  ('English', 'Native', 0),
  ('Shona', 'Native', 1),
  ('French', 'Intermediate', 2);

-- Insert default interests
INSERT INTO public.interests (name, sort_order) VALUES
  ('AI', 0),
  ('IoT', 1),
  ('Robotics', 2),
  ('Research', 3);
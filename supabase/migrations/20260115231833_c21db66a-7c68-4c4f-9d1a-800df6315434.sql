-- Create graphic_designs table for portfolio work
CREATE TABLE public.graphic_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'General',
  image_urls TEXT[] DEFAULT '{}',
  tools_used TEXT[] DEFAULT '{}',
  client TEXT,
  project_url TEXT,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.graphic_designs ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view graphic designs" ON public.graphic_designs
  FOR SELECT USING (true);

-- Admin write access
CREATE POLICY "Admins can insert graphic designs" ON public.graphic_designs
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update graphic designs" ON public.graphic_designs
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete graphic designs" ON public.graphic_designs
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Add trigger for updated_at
CREATE TRIGGER update_graphic_designs_updated_at
  BEFORE UPDATE ON public.graphic_designs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
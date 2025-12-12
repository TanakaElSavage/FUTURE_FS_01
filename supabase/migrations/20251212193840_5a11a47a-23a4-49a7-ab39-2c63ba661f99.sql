-- Add collaborators column to projects table
ALTER TABLE public.projects 
ADD COLUMN collaborators jsonb DEFAULT '[]'::jsonb;
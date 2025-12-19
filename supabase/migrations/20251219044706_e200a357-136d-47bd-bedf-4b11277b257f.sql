-- Add sort_order column to skills table
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Add sort_order column to achievements table
ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Add sort_order column to projects table
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Add sort_order column to volunteer_work table
ALTER TABLE public.volunteer_work ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Add sort_order column to work_experience table
ALTER TABLE public.work_experience ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Add sort_order column to blog_posts table
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Create indexes for better performance on sorting
CREATE INDEX IF NOT EXISTS idx_skills_sort_order ON public.skills(sort_order);
CREATE INDEX IF NOT EXISTS idx_achievements_sort_order ON public.achievements(sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON public.projects(sort_order);
CREATE INDEX IF NOT EXISTS idx_volunteer_work_sort_order ON public.volunteer_work(sort_order);
CREATE INDEX IF NOT EXISTS idx_work_experience_sort_order ON public.work_experience(sort_order);
CREATE INDEX IF NOT EXISTS idx_blog_posts_sort_order ON public.blog_posts(sort_order);
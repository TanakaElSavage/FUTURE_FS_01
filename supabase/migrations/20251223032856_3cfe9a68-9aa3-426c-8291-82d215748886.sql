-- Add image_urls array column to projects for multiple images
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Migrate existing image_url to image_urls array if not null
UPDATE public.projects 
SET image_urls = ARRAY[image_url] 
WHERE image_url IS NOT NULL AND (image_urls IS NULL OR image_urls = '{}');

-- Add image_urls array column to certificates for multiple images
ALTER TABLE public.certificates ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Migrate existing image_url to image_urls array if not null
UPDATE public.certificates 
SET image_urls = ARRAY[image_url] 
WHERE image_url IS NOT NULL AND (image_urls IS NULL OR image_urls = '{}');
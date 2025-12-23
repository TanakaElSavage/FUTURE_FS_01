-- Add image_urls array column to achievements for multiple images
ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Migrate existing image_url to image_urls array if not null
UPDATE public.achievements 
SET image_urls = ARRAY[image_url] 
WHERE image_url IS NOT NULL AND (image_urls IS NULL OR image_urls = '{}');

-- Add class column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS class text NOT NULL DEFAULT 'Dano'
CHECK (class IN ('Healer', 'Tank', 'Dano'));

-- Add new color columns to avatar table
ALTER TABLE public.avatar
ADD COLUMN IF NOT EXISTS body_color text NOT NULL DEFAULT '#c68642',
ADD COLUMN IF NOT EXISTS shirt_color text NOT NULL DEFAULT '#3b82f6',
ADD COLUMN IF NOT EXISTS pants_color text NOT NULL DEFAULT '#1f2937',
ADD COLUMN IF NOT EXISTS shorts boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS shoes_color text NOT NULL DEFAULT '#111827',
ADD COLUMN IF NOT EXISTS background_color text NOT NULL DEFAULT '#0ea5e9',
ADD COLUMN IF NOT EXISTS weapon_id uuid;

-- Drop old columns that are no longer needed (if they exist)
ALTER TABLE public.avatar 
DROP COLUMN IF EXISTS body,
DROP COLUMN IF EXISTS outfit,
DROP COLUMN IF EXISTS accessory,
DROP COLUMN IF EXISTS background;

-- Add missing columns for the modular avatar system
ALTER TABLE public.avatar 
ADD COLUMN IF NOT EXISTS hair_color text NOT NULL DEFAULT 'hair_pal_01',
ADD COLUMN IF NOT EXISTS accessory_id text DEFAULT NULL;

-- Update default values for existing columns to match new system
ALTER TABLE public.avatar 
ALTER COLUMN hair_id SET DEFAULT 'hair_m_01',
ALTER COLUMN top_id SET DEFAULT 'top_01',
ALTER COLUMN bottom_id SET DEFAULT 'bottom_01',
ALTER COLUMN boots_id SET DEFAULT 'boots_01',
ALTER COLUMN palette_skin SET DEFAULT 'skin_02',
ALTER COLUMN palette_top SET DEFAULT 'top_pal_01',
ALTER COLUMN palette_bottom SET DEFAULT 'bottom_pal_01',
ALTER COLUMN palette_boots SET DEFAULT 'boots_pal_01',
ALTER COLUMN background_color SET DEFAULT '#0ea5e9';
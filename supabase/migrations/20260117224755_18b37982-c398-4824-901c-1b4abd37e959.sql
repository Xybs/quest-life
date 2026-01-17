-- Add new columns to avatar table for FF1-style layered sprite system
ALTER TABLE public.avatar 
ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT 'Masculino',
ADD COLUMN IF NOT EXISTS base_id text NOT NULL DEFAULT 'base_m_01',
ADD COLUMN IF NOT EXISTS hair_id text NOT NULL DEFAULT 'hair_m_01',
ADD COLUMN IF NOT EXISTS top_id text NOT NULL DEFAULT 'top_01',
ADD COLUMN IF NOT EXISTS bottom_id text NOT NULL DEFAULT 'pants_01',
ADD COLUMN IF NOT EXISTS boots_id text NOT NULL DEFAULT 'boots_01',
ADD COLUMN IF NOT EXISTS palette_skin text NOT NULL DEFAULT 'skin_01',
ADD COLUMN IF NOT EXISTS palette_top text NOT NULL DEFAULT 'top_pal_01',
ADD COLUMN IF NOT EXISTS palette_bottom text NOT NULL DEFAULT 'bottom_pal_01',
ADD COLUMN IF NOT EXISTS palette_boots text NOT NULL DEFAULT 'boots_pal_01';

-- Add check constraint for gender
ALTER TABLE public.avatar 
ADD CONSTRAINT avatar_gender_check CHECK (gender IN ('Masculino', 'Feminino'));

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_avatar_user_id ON public.avatar(user_id);
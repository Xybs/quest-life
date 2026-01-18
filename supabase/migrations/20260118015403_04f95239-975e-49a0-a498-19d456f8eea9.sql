-- Create heads table for avatar head sprites
CREATE TABLE public.heads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bodies table for avatar body sprites
CREATE TABLE public.bodies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.heads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bodies ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to view heads and bodies (they're shared assets)
CREATE POLICY "Anyone can view heads" ON public.heads FOR SELECT USING (true);
CREATE POLICY "Anyone can view bodies" ON public.bodies FOR SELECT USING (true);

-- Add selected avatar columns to profiles
ALTER TABLE public.profiles 
ADD COLUMN selected_head_id UUID REFERENCES public.heads(id),
ADD COLUMN selected_body_id UUID REFERENCES public.bodies(id);

-- Insert default head options
INSERT INTO public.heads (name, image_url) VALUES
  ('Guerreiro', '/avatars/heads/warrior.png'),
  ('Mago', '/avatars/heads/mage.png'),
  ('Arqueiro', '/avatars/heads/archer.png'),
  ('Ninja', '/avatars/heads/ninja.png'),
  ('Cavaleiro', '/avatars/heads/knight.png'),
  ('Bárbaro', '/avatars/heads/barbarian.png');

-- Insert default body options
INSERT INTO public.bodies (name, image_url) VALUES
  ('Armadura Leve', '/avatars/bodies/light-armor.png'),
  ('Armadura Pesada', '/avatars/bodies/heavy-armor.png'),
  ('Robe', '/avatars/bodies/robe.png'),
  ('Traje Ninja', '/avatars/bodies/ninja-suit.png'),
  ('Túnica', '/avatars/bodies/tunic.png'),
  ('Armadura Real', '/avatars/bodies/royal-armor.png');
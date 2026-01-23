-- Function to handle new user setup when added directly to auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_display_name TEXT;
BEGIN
  -- Extract display name from email or raw_user_meta_data
  v_display_name := COALESCE(
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );

  -- Create profile (using upsert to handle edge cases)
  INSERT INTO public.profiles (
    id,
    name,
    current_streak,
    longest_streak,
    hp,
    shield_active,
    password_temporary,
    initialized,
    class,
    xp,
    level,
    shards
  )
  VALUES (
    NEW.id,
    v_display_name,
    0,
    0,
    50,
    true,
    true, -- Mark as temporary password for users added directly
    false,
    'Dano',
    0,
    1,
    0
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create default avatar
  INSERT INTO public.avatar (
    user_id,
    gender,
    base_id,
    hair_id,
    top_id,
    bottom_id,
    boots_id,
    palette_skin,
    palette_top,
    palette_bottom,
    palette_boots,
    background_color
  )
  VALUES (
    NEW.id,
    'Masculino',
    'base_m_01',
    'hair_m_01',
    'top_01',
    'pants_01',
    'boots_01',
    'skin_01',
    'top_pal_01',
    'bottom_pal_01',
    'boots_pal_01',
    '#0ea5e9'
  )
  ON CONFLICT (user_id) DO NOTHING;

  -- Create base
  INSERT INTO public.base (user_id, name, level)
  VALUES (NEW.id, 'Acampamento', 1)
  ON CONFLICT (user_id) DO NOTHING;

  -- Create base structure (campfire)
  INSERT INTO public.base_structures (user_id, base_id, structure_key, level, is_active)
  SELECT NEW.id, b.id, 'campfire', 1, true
  FROM public.base b
  WHERE b.user_id = NEW.id
  ON CONFLICT (user_id, structure_key) DO NOTHING;

  -- Create attributes
  INSERT INTO public.attributes (user_id, strength, resilience, intellect, focus, vitality)
  VALUES (NEW.id, 1, 1, 1, 1, 1)
  ON CONFLICT (user_id) DO NOTHING;

  -- Create npc_state for mentor
  INSERT INTO public.npc_state (user_id, mentor_stage)
  VALUES (NEW.id, 1)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users to auto-setup new users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Update initialize_player_rpg to use proper UPSERT logic
CREATE OR REPLACE FUNCTION public.initialize_player_rpg(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_base_id UUID;
BEGIN
  -- Create or update base (using upsert pattern)
  INSERT INTO base (user_id, name, level)
  VALUES (p_user_id, 'Acampamento', 1)
  ON CONFLICT (user_id) DO UPDATE SET
    name = 'Acampamento',
    level = 1
  RETURNING id INTO v_base_id;
  
  -- Get base_id if RETURNING didn't work (edge case)
  IF v_base_id IS NULL THEN
    SELECT id INTO v_base_id FROM base WHERE user_id = p_user_id;
  END IF;
  
  -- Create or reset campfire structure (using upsert pattern)
  INSERT INTO base_structures (user_id, base_id, structure_key, level, is_active)
  VALUES (p_user_id, v_base_id, 'campfire', 1, true)
  ON CONFLICT (user_id, structure_key) DO UPDATE SET
    base_id = EXCLUDED.base_id,
    level = 1,
    is_active = true,
    updated_at = now();
  
  -- Create or reset attributes (using upsert pattern)
  INSERT INTO attributes (user_id, strength, resilience, intellect, focus, vitality)
  VALUES (p_user_id, 1, 1, 1, 1, 1)
  ON CONFLICT (user_id) DO UPDATE SET
    strength = 1,
    resilience = 1,
    intellect = 1,
    focus = 1,
    vitality = 1,
    updated_at = now();
END;
$$;

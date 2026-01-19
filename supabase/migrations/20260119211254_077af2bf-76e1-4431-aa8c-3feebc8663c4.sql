-- Update base_structures to allow levels up to 5
ALTER TABLE public.base_structures DROP CONSTRAINT IF EXISTS base_structures_level_check;
ALTER TABLE public.base_structures ADD CONSTRAINT base_structures_level_check CHECK (level >= 1 AND level <= 5);

-- Update check_structure_progression function to support levels 4 and 5
CREATE OR REPLACE FUNCTION public.check_structure_progression(p_user_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile profiles%ROWTYPE;
  v_campfire base_structures%ROWTYPE;
  v_old_level INTEGER;
  v_new_level INTEGER;
  v_is_active BOOLEAN;
  v_result JSON;
BEGIN
  -- Get profile
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Profile not found');
  END IF;
  
  -- Get campfire structure
  SELECT * INTO v_campfire FROM base_structures 
  WHERE user_id = p_user_id AND structure_key = 'campfire';
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Campfire not found');
  END IF;
  
  v_old_level := v_campfire.level;
  v_new_level := v_old_level;
  
  -- Calculate new level based on streak and player level
  -- Level 5: 90 days streak + level 20
  -- Level 4: 45 days streak + level 10  
  -- Level 3: 21 days streak
  -- Level 2: 7 days streak
  -- Level 1: default
  IF v_profile.current_streak >= 90 AND v_profile.level >= 20 THEN
    v_new_level := 5;
  ELSIF v_profile.current_streak >= 45 AND v_profile.level >= 10 THEN
    v_new_level := 4;
  ELSIF v_profile.current_streak >= 21 THEN
    v_new_level := 3;
  ELSIF v_profile.current_streak >= 7 THEN
    v_new_level := 2;
  END IF;
  
  -- Determine if bonus is active (streak must still meet requirements)
  v_is_active := CASE
    WHEN v_new_level = 5 THEN v_profile.current_streak >= 90 AND v_profile.level >= 20
    WHEN v_new_level = 4 THEN v_profile.current_streak >= 45 AND v_profile.level >= 10
    WHEN v_new_level = 3 THEN v_profile.current_streak >= 21
    WHEN v_new_level = 2 THEN v_profile.current_streak >= 7
    ELSE true
  END;
  
  -- Update structure if level changed or active status changed
  IF v_new_level > v_old_level OR v_campfire.is_active != v_is_active THEN
    UPDATE base_structures
    SET level = GREATEST(level, v_new_level),
        is_active = v_is_active,
        updated_at = now()
    WHERE user_id = p_user_id AND structure_key = 'campfire';
    
    -- Also update base level to match campfire level
    UPDATE base
    SET level = GREATEST(level, v_new_level)
    WHERE user_id = p_user_id;
  END IF;
  
  v_result := json_build_object(
    'success', true,
    'old_level', v_old_level,
    'new_level', v_new_level,
    'level_up', v_new_level > v_old_level,
    'is_active', v_is_active
  );
  
  RETURN v_result;
END;
$$;

-- Update get_campfire_xp_bonus to handle levels 4 and 5
CREATE OR REPLACE FUNCTION public.get_campfire_xp_bonus(p_user_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_campfire base_structures%ROWTYPE;
  v_bonus NUMERIC := 0;
BEGIN
  SELECT * INTO v_campfire FROM base_structures 
  WHERE user_id = p_user_id AND structure_key = 'campfire';
  
  IF NOT FOUND OR NOT v_campfire.is_active THEN
    RETURN 0;
  END IF;
  
  -- Calculate bonus based on level
  -- Level 5: +15% XP
  -- Level 4: +10% XP
  -- Level 2-3: +5% XP
  v_bonus := CASE v_campfire.level
    WHEN 5 THEN 0.15
    WHEN 4 THEN 0.10
    WHEN 3 THEN 0.05
    WHEN 2 THEN 0.05
    ELSE 0
  END;
  
  RETURN v_bonus;
END;
$$;
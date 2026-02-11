-- Admin/God Mode System
-- Adds is_admin flag and admin RPC functions for testing and debugging

-- Add is_admin column to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;

-- Helper function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  );
END;
$$;

-- Admin: Set base level
CREATE OR REPLACE FUNCTION public.admin_set_base_level(p_level INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_level < 1 OR p_level > 5 THEN
    RETURN json_build_object('success', false, 'error', 'Level must be between 1 and 5');
  END IF;

  UPDATE base SET level = p_level WHERE user_id = auth.uid();

  RETURN json_build_object('success', true, 'new_level', p_level);
END;
$$;

-- Admin: Set campfire level
CREATE OR REPLACE FUNCTION public.admin_set_campfire_level(p_level INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_level < 1 OR p_level > 5 THEN
    RETURN json_build_object('success', false, 'error', 'Level must be between 1 and 5');
  END IF;

  UPDATE base_structures
  SET level = p_level
  WHERE user_id = auth.uid() AND structure_key = 'campfire';

  RETURN json_build_object('success', true, 'new_level', p_level);
END;
$$;

-- Admin: Set campfire active status
CREATE OR REPLACE FUNCTION public.admin_set_campfire_active(p_active BOOLEAN)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  UPDATE base_structures
  SET is_active = p_active
  WHERE user_id = auth.uid() AND structure_key = 'campfire';

  RETURN json_build_object('success', true, 'is_active', p_active);
END;
$$;

-- Admin: Set player level
CREATE OR REPLACE FUNCTION public.admin_set_player_level(p_level INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_level < 1 THEN
    RETURN json_build_object('success', false, 'error', 'Level must be at least 1');
  END IF;

  UPDATE profiles SET level = p_level, xp = 0 WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'new_level', p_level);
END;
$$;

-- Admin: Set XP
CREATE OR REPLACE FUNCTION public.admin_set_xp(p_xp INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_xp < 0 THEN
    RETURN json_build_object('success', false, 'error', 'XP cannot be negative');
  END IF;

  UPDATE profiles SET xp = p_xp WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'new_xp', p_xp);
END;
$$;

-- Admin: Set shards
CREATE OR REPLACE FUNCTION public.admin_set_shards(p_shards INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_shards < 0 THEN
    RETURN json_build_object('success', false, 'error', 'Shards cannot be negative');
  END IF;

  UPDATE profiles SET shards = p_shards WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'new_shards', p_shards);
END;
$$;

-- Admin: Set HP
CREATE OR REPLACE FUNCTION public.admin_set_hp(p_hp INTEGER)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_hp < 0 THEN
    RETURN json_build_object('success', false, 'error', 'HP cannot be negative');
  END IF;

  UPDATE profiles SET hp = p_hp WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'new_hp', p_hp);
END;
$$;

-- Admin: Set streak
CREATE OR REPLACE FUNCTION public.admin_set_streak(p_current_streak INTEGER, p_longest_streak INTEGER DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_longest INTEGER;
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_current_streak < 0 THEN
    RETURN json_build_object('success', false, 'error', 'Streak cannot be negative');
  END IF;

  -- If longest not provided, use current if it's higher than existing
  IF p_longest_streak IS NULL THEN
    SELECT GREATEST(longest_streak, p_current_streak) INTO v_longest
    FROM profiles WHERE id = auth.uid();
  ELSE
    v_longest := GREATEST(p_longest_streak, p_current_streak);
  END IF;

  UPDATE profiles
  SET current_streak = p_current_streak,
      longest_streak = v_longest,
      last_task_completed_at = CURRENT_DATE
  WHERE id = auth.uid();

  -- Trigger structure progression check (base/campfire may level up)
  PERFORM check_structure_progression(auth.uid());

  RETURN json_build_object(
    'success', true,
    'current_streak', p_current_streak,
    'longest_streak', v_longest
  );
END;
$$;

-- Admin: Set shield status
CREATE OR REPLACE FUNCTION public.admin_set_shield(p_active BOOLEAN)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  UPDATE profiles
  SET shield_active = p_active,
      shield_used_at = CASE WHEN p_active THEN NULL ELSE CURRENT_DATE END
  WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'shield_active', p_active);
END;
$$;

-- Admin: Set class
CREATE OR REPLACE FUNCTION public.admin_set_class(p_class TEXT)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  IF p_class NOT IN ('Curador', 'Tank', 'Dano') THEN
    RETURN json_build_object('success', false, 'error', 'Invalid class. Must be Curador, Tank, or Dano');
  END IF;

  UPDATE profiles SET class = p_class WHERE id = auth.uid();

  RETURN json_build_object('success', true, 'new_class', p_class);
END;
$$;

-- Admin: Set attributes
CREATE OR REPLACE FUNCTION public.admin_set_attributes(
  p_strength INTEGER DEFAULT NULL,
  p_resilience INTEGER DEFAULT NULL,
  p_intellect INTEGER DEFAULT NULL,
  p_focus INTEGER DEFAULT NULL,
  p_vitality INTEGER DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result RECORD;
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  UPDATE attributes
  SET
    strength = COALESCE(p_strength, strength),
    resilience = COALESCE(p_resilience, resilience),
    intellect = COALESCE(p_intellect, intellect),
    focus = COALESCE(p_focus, focus),
    vitality = COALESCE(p_vitality, vitality),
    updated_at = NOW()
  WHERE user_id = auth.uid()
  RETURNING * INTO v_result;

  RETURN json_build_object(
    'success', true,
    'attributes', json_build_object(
      'strength', v_result.strength,
      'resilience', v_result.resilience,
      'intellect', v_result.intellect,
      'focus', v_result.focus,
      'vitality', v_result.vitality
    )
  );
END;
$$;

-- Admin: Reset all progress (nuclear option)
CREATE OR REPLACE FUNCTION public.admin_reset_progress()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  -- Reset profile
  UPDATE profiles
  SET level = 1, xp = 0, shards = 0, hp = 50,
      current_streak = 0, longest_streak = 0,
      shield_active = FALSE, shield_used_at = NULL,
      last_task_completed_at = NULL
  WHERE id = auth.uid();

  -- Reset base
  UPDATE base SET level = 1 WHERE user_id = auth.uid();

  -- Reset structures
  UPDATE base_structures SET level = 1, is_active = TRUE WHERE user_id = auth.uid();

  -- Reset attributes
  UPDATE attributes
  SET strength = 0, resilience = 0, intellect = 0, focus = 0, vitality = 0
  WHERE user_id = auth.uid();

  -- Delete task completions (reset tasks to pending)
  UPDATE tasks SET status = 'Pendente', completed_at = NULL WHERE user_id = auth.uid();

  -- Delete habit logs
  DELETE FROM habit_logs WHERE user_id = auth.uid();

  -- Delete XP history
  DELETE FROM xp_history WHERE user_id = auth.uid();

  -- Delete reward claims
  DELETE FROM reward_claims WHERE user_id = auth.uid();

  RETURN json_build_object('success', true, 'message', 'All progress has been reset');
END;
$$;

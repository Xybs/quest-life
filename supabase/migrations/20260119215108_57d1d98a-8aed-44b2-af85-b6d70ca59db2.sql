-- Add base level shard bonus: +10% per level (Level 2 = +10%, Level 3 = +20%, etc.)

-- Create function to get base shard bonus multiplier
CREATE OR REPLACE FUNCTION public.get_base_shard_bonus(p_user_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_base base%ROWTYPE;
  v_bonus NUMERIC := 1.0;
BEGIN
  SELECT * INTO v_base FROM base
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN 1.0;
  END IF;

  -- Calculate bonus based on level: +10% per level above 1
  -- Level 1: 1.0 (no bonus)
  -- Level 2: 1.1 (+10%)
  -- Level 3: 1.2 (+20%)
  -- Level 4: 1.3 (+30%)
  -- Level 5: 1.4 (+40%)
  IF v_base.level > 1 THEN
    v_bonus := 1.0 + ((v_base.level - 1) * 0.1);
  END IF;

  RETURN v_bonus;
END;
$$;

-- Update complete_task to include base shard bonus
CREATE OR REPLACE FUNCTION public.complete_task(task_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_task tasks%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_xp_gained INTEGER;
  v_new_xp INTEGER;
  v_new_level INTEGER;
  v_leveled_up BOOLEAN := FALSE;
  v_new_shards INTEGER;
  v_shards_gained INTEGER;
  v_xp_bonus NUMERIC;
  v_campfire_bonus NUMERIC;
  v_base_shard_bonus NUMERIC;
BEGIN
  -- Get the task
  SELECT * INTO v_task FROM tasks WHERE id = task_id AND user_id = auth.uid();

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Tarefa não encontrada');
  END IF;

  IF v_task.status = 'Concluída' THEN
    RETURN json_build_object('success', false, 'error', 'Tarefa já foi concluída');
  END IF;

  -- Get user profile
  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Perfil não encontrado');
  END IF;

  -- Calculate base XP based on difficulty
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_xp_gained := 10;
    WHEN 'Média' THEN v_xp_gained := 25;
    WHEN 'Difícil' THEN v_xp_gained := 50;
    ELSE v_xp_gained := 10;
  END CASE;

  -- Apply 2% XP bonus for Dano class
  IF v_profile.class = 'Dano' THEN
    v_xp_bonus := v_xp_gained * 0.02;
    v_xp_gained := v_xp_gained + CEIL(v_xp_bonus);
  END IF;

  -- Apply campfire bonus (5% if level 2+ and active)
  v_campfire_bonus := get_campfire_xp_bonus(auth.uid());
  IF v_campfire_bonus > 1.0 THEN
    v_xp_gained := CEIL(v_xp_gained * v_campfire_bonus);
  END IF;

  -- Mark task as completed
  UPDATE tasks
  SET status = 'Concluída', completed_at = NOW()
  WHERE id = task_id;

  -- Calculate new XP and level
  v_new_xp := v_profile.xp + v_xp_gained;
  v_new_level := v_profile.level;

  -- Check for level up (100 XP per level)
  WHILE v_new_xp >= (v_new_level * 100) LOOP
    v_new_xp := v_new_xp - (v_new_level * 100);
    v_new_level := v_new_level + 1;
    v_leveled_up := TRUE;
  END LOOP;

  -- Calculate shards based on difficulty (Fácil=2, Média=5, Difícil=10)
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_shards_gained := 2;
    WHEN 'Média' THEN v_shards_gained := 5;
    WHEN 'Difícil' THEN v_shards_gained := 10;
    ELSE v_shards_gained := 2;
  END CASE;

  -- Apply base shard bonus
  v_base_shard_bonus := get_base_shard_bonus(auth.uid());
  IF v_base_shard_bonus > 1.0 THEN
    v_shards_gained := CEIL(v_shards_gained * v_base_shard_bonus);
  END IF;

  v_new_shards := v_profile.shards + v_shards_gained;

  -- Record XP history
  INSERT INTO xp_history (user_id, xp_amount, source)
  VALUES (auth.uid(), v_xp_gained, 'task:' || v_task.title);

  -- Update profile with XP, level, and shards (NO streak update here)
  UPDATE profiles
  SET xp = v_new_xp,
      level = v_new_level,
      shards = v_new_shards
  WHERE id = auth.uid();

  -- Check structure progression
  PERFORM check_structure_progression(auth.uid());

  -- Check attribute progression
  PERFORM check_attribute_progression(auth.uid());

  RETURN json_build_object(
    'success', true,
    'xp_gained', v_xp_gained,
    'shards_gained', v_shards_gained,
    'new_level', v_new_level,
    'leveled_up', v_leveled_up,
    'new_xp', v_new_xp,
    'new_shards', v_new_shards,
    'campfire_bonus_applied', v_campfire_bonus > 1.0,
    'base_shard_bonus_applied', v_base_shard_bonus > 1.0
  );
END;
$$;

-- Update increment_habit to include base shard bonus
CREATE OR REPLACE FUNCTION public.increment_habit(p_habit_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_habit habits%ROWTYPE;
  v_log habit_logs%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_new_xp INTEGER;
  v_new_level INTEGER;
  v_new_shards INTEGER;
  v_shards_gained INTEGER;
  v_leveled_up BOOLEAN := FALSE;
  v_xp_needed INTEGER;
  v_just_completed BOOLEAN := FALSE;
  v_xp_reward INTEGER;
  v_xp_bonus NUMERIC;
  v_campfire_bonus NUMERIC;
  v_base_shard_bonus NUMERIC;
BEGIN
  -- Get the habit
  SELECT * INTO v_habit FROM habits WHERE id = p_habit_id AND user_id = auth.uid();

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Hábito não encontrado');
  END IF;

  -- Get or create today's log
  SELECT * INTO v_log FROM habit_logs
  WHERE habit_id = p_habit_id AND log_date = CURRENT_DATE;

  IF NOT FOUND THEN
    INSERT INTO habit_logs (habit_id, user_id, log_date, current_count)
    VALUES (p_habit_id, auth.uid(), CURRENT_DATE, 1)
    RETURNING * INTO v_log;
  ELSE
    -- Don't increment if already completed
    IF v_log.completed THEN
      RETURN json_build_object('success', false, 'error', 'Hábito já completado hoje');
    END IF;

    UPDATE habit_logs
    SET current_count = current_count + 1
    WHERE id = v_log.id
    RETURNING * INTO v_log;
  END IF;

  -- Check if just completed target
  IF v_log.current_count >= v_habit.target_count AND NOT v_log.completed THEN
    v_just_completed := TRUE;
    UPDATE habit_logs
    SET completed = TRUE, completed_at = now()
    WHERE id = v_log.id;

    -- Get current profile
    SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();

    -- Calculate XP with Dano bonus
    v_xp_reward := v_habit.xp_reward;
    IF v_profile.class = 'Dano' THEN
      v_xp_bonus := v_xp_reward * 0.02;
      v_xp_reward := v_xp_reward + CEIL(v_xp_bonus);
    END IF;

    -- Apply campfire bonus (5% if level 2+ and active)
    v_campfire_bonus := get_campfire_xp_bonus(auth.uid());
    IF v_campfire_bonus > 1.0 THEN
      v_xp_reward := CEIL(v_xp_reward * v_campfire_bonus);
    END IF;

    -- Calculate shards with base bonus
    v_shards_gained := 5; -- Base shards per completed habit
    v_base_shard_bonus := get_base_shard_bonus(auth.uid());
    IF v_base_shard_bonus > 1.0 THEN
      v_shards_gained := CEIL(v_shards_gained * v_base_shard_bonus);
    END IF;

    -- Calculate new XP, level, and shards
    v_new_xp := v_profile.xp + v_xp_reward;
    v_new_level := v_profile.level;
    v_new_shards := v_profile.shards + v_shards_gained;

    -- Level up loop
    LOOP
      v_xp_needed := v_new_level * 100;
      EXIT WHEN v_new_xp < v_xp_needed;
      v_new_xp := v_new_xp - v_xp_needed;
      v_new_level := v_new_level + 1;
      v_leveled_up := TRUE;
    END LOOP;

    -- Update profile
    UPDATE profiles
    SET xp = v_new_xp, level = v_new_level, shards = v_new_shards
    WHERE id = auth.uid();

    -- Log XP to history
    INSERT INTO xp_history (user_id, source, xp_amount)
    VALUES (auth.uid(), 'Hábito: ' || v_habit.title, v_xp_reward);

    -- Check structure and attribute progression
    PERFORM check_structure_progression(auth.uid());
    PERFORM check_attribute_progression(auth.uid());

    RETURN json_build_object(
      'success', true,
      'completed', true,
      'current_count', v_log.current_count,
      'target_count', v_habit.target_count,
      'xp_gained', v_xp_reward,
      'shards_gained', v_shards_gained,
      'new_xp', v_new_xp,
      'new_level', v_new_level,
      'new_shards', v_new_shards,
      'leveled_up', v_leveled_up,
      'campfire_bonus_applied', v_campfire_bonus > 1.0,
      'base_shard_bonus_applied', v_base_shard_bonus > 1.0
    );
  END IF;

  RETURN json_build_object(
    'success', true,
    'completed', false,
    'current_count', v_log.current_count,
    'target_count', v_habit.target_count
  );
END;
$$;

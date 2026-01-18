-- Add health and class-related fields to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS hp INTEGER NOT NULL DEFAULT 50,
ADD COLUMN IF NOT EXISTS shield_active BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS shield_used_at DATE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS last_heal_at DATE DEFAULT NULL;

-- Update complete_task function to give 2% XP bonus for Dano class
CREATE OR REPLACE FUNCTION public.complete_task(task_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  
  RETURN json_build_object(
    'success', true,
    'xp_gained', v_xp_gained,
    'shards_gained', v_shards_gained,
    'new_level', v_new_level,
    'leveled_up', v_leveled_up,
    'new_xp', v_new_xp,
    'new_shards', v_new_shards
  );
END;
$function$;

-- Update increment_habit to give 2% XP bonus for Dano class
CREATE OR REPLACE FUNCTION public.increment_habit(p_habit_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_habit habits%ROWTYPE;
  v_log habit_logs%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_new_xp INTEGER;
  v_new_level INTEGER;
  v_new_shards INTEGER;
  v_leveled_up BOOLEAN := FALSE;
  v_xp_needed INTEGER;
  v_just_completed BOOLEAN := FALSE;
  v_xp_reward INTEGER;
  v_xp_bonus NUMERIC;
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
    
    -- Calculate new XP, level, and shards
    v_new_xp := v_profile.xp + v_xp_reward;
    v_new_level := v_profile.level;
    v_new_shards := v_profile.shards + 5; -- 5 shards per completed habit
    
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
    
    RETURN json_build_object(
      'success', true,
      'completed', true,
      'current_count', v_log.current_count,
      'target_count', v_habit.target_count,
      'xp_gained', v_xp_reward,
      'shards_gained', 5,
      'new_xp', v_new_xp,
      'new_level', v_new_level,
      'new_shards', v_new_shards,
      'leveled_up', v_leveled_up
    );
  END IF;
  
  RETURN json_build_object(
    'success', true,
    'completed', false,
    'current_count', v_log.current_count,
    'target_count', v_habit.target_count
  );
END;
$function$;

-- Create function for Healer daily heal
CREATE OR REPLACE FUNCTION public.use_healer_ability()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_profile profiles%ROWTYPE;
  v_new_hp INTEGER;
BEGIN
  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Perfil não encontrado');
  END IF;
  
  IF v_profile.class != 'Healer' THEN
    RETURN json_build_object('success', false, 'error', 'Apenas Healers podem usar essa habilidade');
  END IF;
  
  IF v_profile.last_heal_at = CURRENT_DATE THEN
    RETURN json_build_object('success', false, 'error', 'Você já usou a cura hoje');
  END IF;
  
  IF v_profile.hp >= 50 THEN
    RETURN json_build_object('success', false, 'error', 'Vida já está cheia');
  END IF;
  
  v_new_hp := LEAST(v_profile.hp + 5, 50);
  
  UPDATE profiles 
  SET hp = v_new_hp, last_heal_at = CURRENT_DATE
  WHERE id = auth.uid();
  
  RETURN json_build_object(
    'success', true,
    'healed', 5,
    'new_hp', v_new_hp
  );
END;
$function$;

-- Update calculate_daily_streaks to handle HP, shields, and death
CREATE OR REPLACE FUNCTION public.calculate_daily_streaks()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user RECORD;
  v_pending_tasks INTEGER;
  v_new_streak INTEGER;
  v_longest_streak INTEGER;
  v_streak_bonus INTEGER;
  v_today DATE := CURRENT_DATE;
  v_users_updated INTEGER := 0;
  v_streaks_increased INTEGER := 0;
  v_streaks_reset INTEGER := 0;
  v_hp_lost INTEGER;
  v_new_hp INTEGER;
  v_shield_recharged BOOLEAN;
BEGIN
  -- Loop through all users with profiles
  FOR v_user IN SELECT * FROM profiles LOOP
    v_streak_bonus := 0;
    v_shield_recharged := FALSE;
    
    -- Check if Tank shield should be recharged (5 days since use)
    IF v_user.class = 'Tank' AND v_user.shield_used_at IS NOT NULL 
       AND v_user.shield_used_at <= v_today - INTERVAL '5 days' 
       AND v_user.shield_active = FALSE THEN
      v_shield_recharged := TRUE;
    END IF;
    
    -- Count pending daily tasks for this user
    SELECT COUNT(*) INTO v_pending_tasks
    FROM tasks
    WHERE user_id = v_user.id
      AND status = 'Pendente'
      AND type = 'Diária';
    
    -- Calculate new streak based on whether all tasks were completed
    IF v_pending_tasks = 0 THEN
      -- All daily tasks completed!
      IF v_user.last_task_completed_at IS NULL THEN
        -- First day completing all tasks
        v_new_streak := 1;
      ELSIF v_user.last_task_completed_at = v_today THEN
        -- Already counted today, keep streak
        v_new_streak := v_user.current_streak;
      ELSIF v_user.last_task_completed_at = v_today - INTERVAL '1 day' THEN
        -- Completed all tasks yesterday too, increment streak
        v_new_streak := v_user.current_streak + 1;
        v_streaks_increased := v_streaks_increased + 1;
      ELSE
        -- Streak was broken, but completed today, start new streak
        v_new_streak := 1;
      END IF;
      
      -- Update longest streak if needed
      v_longest_streak := GREATEST(v_user.longest_streak, v_new_streak);
      
      -- Check for weekly streak reward (multiple of 7)
      IF v_new_streak > v_user.current_streak AND v_new_streak % 7 = 0 THEN
        v_streak_bonus := 100;
      END IF;
      
      -- Update profile - no HP loss
      UPDATE profiles 
      SET current_streak = v_new_streak,
          longest_streak = v_longest_streak,
          last_task_completed_at = v_today,
          shards = shards + v_streak_bonus,
          shield_active = CASE WHEN v_shield_recharged THEN TRUE ELSE shield_active END
      WHERE id = v_user.id;
      
      v_users_updated := v_users_updated + 1;
    ELSE
      -- User has pending tasks - check Tank shield
      IF v_user.class = 'Tank' AND v_user.shield_active = TRUE THEN
        -- Use shield to protect streak
        UPDATE profiles 
        SET shield_active = FALSE,
            shield_used_at = v_today
        WHERE id = v_user.id;
        -- Streak is protected, no reset or HP loss
      ELSE
        -- No shield, apply penalties
        -- Calculate HP loss based on pending tasks (5 HP per task, max 25)
        v_hp_lost := LEAST(v_pending_tasks * 5, 25);
        v_new_hp := GREATEST(v_user.hp - v_hp_lost, 0);
        
        -- Check for death (HP = 0)
        IF v_new_hp = 0 THEN
          -- Death penalty: lose 50 XP and all shards, reset HP
          UPDATE profiles 
          SET current_streak = 0,
              hp = 50,
              xp = GREATEST(xp - 50, 0),
              shards = 0,
              shield_active = CASE WHEN v_shield_recharged THEN TRUE ELSE shield_active END
          WHERE id = v_user.id;
        ELSE
          -- Reset streak and reduce HP
          IF v_user.current_streak > 0 AND (v_user.last_task_completed_at IS NULL OR v_user.last_task_completed_at < v_today) THEN
            UPDATE profiles 
            SET current_streak = 0,
                hp = v_new_hp,
                shield_active = CASE WHEN v_shield_recharged THEN TRUE ELSE shield_active END
            WHERE id = v_user.id;
            
            v_streaks_reset := v_streaks_reset + 1;
          ELSE
            -- Just update HP
            UPDATE profiles
            SET hp = v_new_hp,
                shield_active = CASE WHEN v_shield_recharged THEN TRUE ELSE shield_active END
            WHERE id = v_user.id;
          END IF;
        END IF;
      END IF;
    END IF;
  END LOOP;
  
  RETURN json_build_object(
    'success', true,
    'users_updated', v_users_updated,
    'streaks_increased', v_streaks_increased,
    'streaks_reset', v_streaks_reset,
    'processed_at', NOW()
  );
END;
$function$;
-- Update calculate_daily_streaks to include daily task reset at the beginning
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
  v_tasks_reset INTEGER := 0;
  v_hp_lost INTEGER;
  v_new_hp INTEGER;
  v_shield_recharged BOOLEAN;
BEGIN
  -- STEP 1: Reset all daily tasks that were completed on previous days
  UPDATE tasks 
  SET status = 'Pendente', completed_at = NULL 
  WHERE type = 'Diária' 
    AND status = 'Concluída' 
    AND DATE(completed_at) < v_today;
  
  GET DIAGNOSTICS v_tasks_reset = ROW_COUNT;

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
      
      -- Check structure and attribute progression
      PERFORM check_structure_progression(v_user.id);
      PERFORM check_attribute_progression(v_user.id);
      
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
      
      -- Update structure active status (pause bonuses if streak broken)
      PERFORM check_structure_progression(v_user.id);
    END IF;
  END LOOP;
  
  RETURN json_build_object(
    'success', true,
    'tasks_reset', v_tasks_reset,
    'users_updated', v_users_updated,
    'streaks_increased', v_streaks_increased,
    'streaks_reset', v_streaks_reset,
    'processed_at', NOW()
  );
END;
$function$;

-- ONE-TIME FIX: Reset all daily tasks that should have been reset but weren't
UPDATE tasks 
SET status = 'Pendente', completed_at = NULL 
WHERE type = 'Diária' 
  AND status = 'Concluída' 
  AND DATE(completed_at) < CURRENT_DATE;
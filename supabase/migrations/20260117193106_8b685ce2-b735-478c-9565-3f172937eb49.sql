-- Remove streak logic from complete_task and create a scheduled function for streak calculation

-- First, update complete_task to remove streak logic
CREATE OR REPLACE FUNCTION public.complete_task(task_id UUID)
RETURNS JSON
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
  
  -- Calculate XP based on difficulty
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_xp_gained := 10;
    WHEN 'Média' THEN v_xp_gained := 25;
    WHEN 'Difícil' THEN v_xp_gained := 50;
    ELSE v_xp_gained := 10;
  END CASE;
  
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
$$;

-- Create function to calculate streaks for all users (called by cron at 23:59)
CREATE OR REPLACE FUNCTION public.calculate_daily_streaks()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
BEGIN
  -- Loop through all users with profiles
  FOR v_user IN SELECT * FROM profiles LOOP
    v_streak_bonus := 0;
    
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
      
      -- Update profile
      UPDATE profiles 
      SET current_streak = v_new_streak,
          longest_streak = v_longest_streak,
          last_task_completed_at = v_today,
          shards = shards + v_streak_bonus
      WHERE id = v_user.id;
      
      v_users_updated := v_users_updated + 1;
    ELSE
      -- User has pending tasks - check if streak should be reset
      -- Only reset if they had a streak and last completion was before today
      IF v_user.current_streak > 0 AND (v_user.last_task_completed_at IS NULL OR v_user.last_task_completed_at < v_today) THEN
        UPDATE profiles 
        SET current_streak = 0
        WHERE id = v_user.id;
        
        v_streaks_reset := v_streaks_reset + 1;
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
$$;

-- Enable required extensions for cron
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
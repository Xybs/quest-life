-- Drop and recreate complete_task function with new streak logic
-- Streak only increments when ALL tasks for the day are completed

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
  v_new_streak INTEGER;
  v_longest_streak INTEGER;
  v_streak_bonus INTEGER := 0;
  v_today DATE := CURRENT_DATE;
  v_remaining_tasks INTEGER;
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
  
  -- Mark task as completed FIRST
  UPDATE tasks 
  SET status = 'Concluída', completed_at = NOW() 
  WHERE id = task_id;
  
  -- Count remaining pending tasks for today
  -- This includes: Diária tasks that are still pending, or Única/Semanal tasks due today that are still pending
  SELECT COUNT(*) INTO v_remaining_tasks
  FROM tasks
  WHERE user_id = auth.uid()
    AND status = 'Pendente'
    AND (
      type = 'Diária'
      OR (due_date IS NOT NULL AND due_date = v_today)
    );
  
  -- Calculate new XP and level
  v_new_xp := v_profile.xp + v_xp_gained;
  v_new_level := v_profile.level;
  
  -- Check for level up (100 XP per level)
  WHILE v_new_xp >= (v_new_level * 100) LOOP
    v_new_xp := v_new_xp - (v_new_level * 100);
    v_new_level := v_new_level + 1;
    v_leveled_up := TRUE;
  END LOOP;
  
  -- Calculate streak - ONLY if all tasks for today are completed
  IF v_remaining_tasks = 0 THEN
    -- All tasks completed for today!
    IF v_profile.last_task_completed_at IS NULL THEN
      -- First time completing all tasks
      v_new_streak := 1;
    ELSIF v_profile.last_task_completed_at = v_today THEN
      -- Already got streak credit today, keep it
      v_new_streak := v_profile.current_streak;
    ELSIF v_profile.last_task_completed_at = v_today - INTERVAL '1 day' THEN
      -- Completed all tasks yesterday too, increment streak
      v_new_streak := v_profile.current_streak + 1;
    ELSE
      -- Streak broken (missed a day), reset to 1
      v_new_streak := 1;
    END IF;
  ELSE
    -- Still have pending tasks, don't update streak yet
    -- But keep current streak value (don't reset until next day check)
    v_new_streak := v_profile.current_streak;
  END IF;
  
  -- Update longest streak if needed
  v_longest_streak := GREATEST(v_profile.longest_streak, v_new_streak);
  
  -- Check for weekly streak reward (multiple of 7) only when streak actually increased
  IF v_remaining_tasks = 0 AND v_new_streak > v_profile.current_streak AND v_new_streak % 7 = 0 THEN
    v_streak_bonus := 100;
  END IF;
  
  -- Calculate shards based on difficulty (Fácil=2, Média=5, Difícil=10)
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_new_shards := v_profile.shards + 2 + v_streak_bonus;
    WHEN 'Média' THEN v_new_shards := v_profile.shards + 5 + v_streak_bonus;
    WHEN 'Difícil' THEN v_new_shards := v_profile.shards + 10 + v_streak_bonus;
    ELSE v_new_shards := v_profile.shards + 2 + v_streak_bonus;
  END CASE;
  
  -- Record XP history
  INSERT INTO xp_history (user_id, xp_amount, source)
  VALUES (auth.uid(), v_xp_gained, 'task:' || v_task.title);
  
  -- Update profile with XP, level, shards, and streak
  -- Only update last_task_completed_at when all tasks are done
  IF v_remaining_tasks = 0 THEN
    UPDATE profiles 
    SET xp = v_new_xp, 
        level = v_new_level, 
        shards = v_new_shards,
        current_streak = v_new_streak,
        longest_streak = v_longest_streak,
        last_task_completed_at = v_today
    WHERE id = auth.uid();
  ELSE
    UPDATE profiles 
    SET xp = v_new_xp, 
        level = v_new_level, 
        shards = v_new_shards
    WHERE id = auth.uid();
  END IF;
  
  RETURN json_build_object(
    'success', true,
    'xp_gained', v_xp_gained,
    'new_level', v_new_level,
    'leveled_up', v_leveled_up,
    'new_streak', v_new_streak,
    'streak_bonus', v_streak_bonus,
    'all_tasks_completed', v_remaining_tasks = 0
  );
END;
$$;
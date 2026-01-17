
-- Extend profiles table with streak fields
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS longest_streak integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_task_completed_at date;

-- Create xp_history table
CREATE TABLE public.xp_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source text NOT NULL,
  xp_amount integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on xp_history
ALTER TABLE public.xp_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for xp_history
CREATE POLICY "Users can view own xp_history" 
ON public.xp_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own xp_history" 
ON public.xp_history 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create avatar table
CREATE TABLE public.avatar (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL DEFAULT 'default',
  outfit text NOT NULL DEFAULT 'default',
  accessory text NOT NULL DEFAULT 'none',
  background text NOT NULL DEFAULT 'default',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on avatar
ALTER TABLE public.avatar ENABLE ROW LEVEL SECURITY;

-- RLS policies for avatar
CREATE POLICY "Users can view own avatar" 
ON public.avatar 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own avatar" 
ON public.avatar 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own avatar" 
ON public.avatar 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create index for xp_history queries
CREATE INDEX idx_xp_history_user_created ON public.xp_history (user_id, created_at DESC);

-- Update complete_task function to handle streaks and XP history
CREATE OR REPLACE FUNCTION public.complete_task(task_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_task tasks%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_new_xp INTEGER;
  v_new_level INTEGER;
  v_new_shards INTEGER;
  v_shards_gained INTEGER;
  v_leveled_up BOOLEAN := FALSE;
  v_xp_needed INTEGER;
  v_today DATE := CURRENT_DATE;
  v_new_streak INTEGER;
  v_streak_bonus INTEGER := 0;
  v_longest_streak INTEGER;
BEGIN
  -- Get the task
  SELECT * INTO v_task FROM tasks WHERE id = task_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Tarefa não encontrada');
  END IF;
  
  -- Check if already completed
  IF v_task.status = 'Concluída' THEN
    RETURN json_build_object('success', false, 'error', 'Tarefa já foi concluída');
  END IF;
  
  -- Mark task as completed
  UPDATE tasks 
  SET status = 'Concluída', completed_at = now() 
  WHERE id = task_id;
  
  -- Get current profile
  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  
  -- Calculate streak
  IF v_profile.last_task_completed_at IS NULL THEN
    -- First task ever
    v_new_streak := 1;
  ELSIF v_profile.last_task_completed_at = v_today THEN
    -- Already completed a task today, keep streak
    v_new_streak := v_profile.current_streak;
  ELSIF v_profile.last_task_completed_at = v_today - INTERVAL '1 day' THEN
    -- Completed yesterday, increment streak
    v_new_streak := v_profile.current_streak + 1;
  ELSE
    -- Streak broken, reset to 1
    v_new_streak := 1;
  END IF;
  
  -- Update longest streak if needed
  v_longest_streak := GREATEST(v_profile.longest_streak, v_new_streak);
  
  -- Check for weekly streak reward (multiple of 7)
  IF v_new_streak > v_profile.current_streak AND v_new_streak % 7 = 0 THEN
    v_streak_bonus := 100;
  END IF;
  
  -- Calculate shards based on difficulty (Fácil=2, Média=5, Difícil=10)
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_shards_gained := 2;
    WHEN 'Média' THEN v_shards_gained := 5;
    WHEN 'Difícil' THEN v_shards_gained := 10;
    ELSE v_shards_gained := 2;
  END CASE;
  
  -- Add streak bonus to shards
  v_shards_gained := v_shards_gained + v_streak_bonus;
  
  -- Calculate new XP, level, and shards
  v_new_xp := v_profile.xp + v_task.xp_reward;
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
  
  -- Update profile with XP, level, shards, and streak
  UPDATE profiles 
  SET xp = v_new_xp, 
      level = v_new_level, 
      shards = v_new_shards,
      current_streak = v_new_streak,
      longest_streak = v_longest_streak,
      last_task_completed_at = v_today
  WHERE id = auth.uid();
  
  -- Log XP to history
  INSERT INTO xp_history (user_id, source, xp_amount)
  VALUES (auth.uid(), 'Tarefa: ' || v_task.title, v_task.xp_reward);
  
  RETURN json_build_object(
    'success', true, 
    'xp_gained', v_task.xp_reward,
    'shards_gained', v_shards_gained,
    'streak_bonus', v_streak_bonus,
    'new_xp', v_new_xp,
    'new_level', v_new_level,
    'new_shards', v_new_shards,
    'new_streak', v_new_streak,
    'longest_streak', v_longest_streak,
    'leveled_up', v_leveled_up
  );
END;
$function$;

-- Update increment_habit function to also log XP history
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
    
    -- Calculate new XP, level, and shards
    v_new_xp := v_profile.xp + v_habit.xp_reward;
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
    VALUES (auth.uid(), 'Hábito: ' || v_habit.title, v_habit.xp_reward);
    
    RETURN json_build_object(
      'success', true,
      'completed', true,
      'current_count', v_log.current_count,
      'target_count', v_habit.target_count,
      'xp_gained', v_habit.xp_reward,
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

-- Function to get weekly summary
CREATE OR REPLACE FUNCTION public.get_weekly_summary()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_total_xp INTEGER;
  v_tasks_completed INTEGER;
  v_profile profiles%ROWTYPE;
  v_start_date DATE := CURRENT_DATE - INTERVAL '7 days';
BEGIN
  -- Get profile for streak
  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  
  -- Get total XP from last 7 days
  SELECT COALESCE(SUM(xp_amount), 0) INTO v_total_xp
  FROM xp_history
  WHERE user_id = auth.uid() AND created_at >= v_start_date;
  
  -- Get tasks completed in last 7 days
  SELECT COUNT(*) INTO v_tasks_completed
  FROM tasks
  WHERE user_id = auth.uid() 
    AND status = 'Concluída' 
    AND completed_at >= v_start_date;
  
  RETURN json_build_object(
    'total_xp', v_total_xp,
    'tasks_completed', v_tasks_completed,
    'current_streak', COALESCE(v_profile.current_streak, 0),
    'longest_streak', COALESCE(v_profile.longest_streak, 0)
  );
END;
$function$;

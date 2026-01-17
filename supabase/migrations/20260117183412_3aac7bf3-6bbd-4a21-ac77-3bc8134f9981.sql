-- Create enums for habits
CREATE TYPE public.habit_frequency AS ENUM ('Diário', 'Semanal');

-- Create habits table
CREATE TABLE public.habits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  frequency public.habit_frequency NOT NULL DEFAULT 'Diário',
  target_count INTEGER NOT NULL DEFAULT 1,
  xp_reward INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create habit_logs table to track daily/weekly progress
CREATE TABLE public.habit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_count INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(habit_id, log_date)
);

-- Create rewards table
CREATE TABLE public.rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  shard_cost INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reward_claims table to track when rewards are claimed
CREATE TABLE public.reward_claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reward_id UUID NOT NULL REFERENCES public.rewards(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  shards_spent INTEGER NOT NULL,
  claimed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add shards column to profiles
ALTER TABLE public.profiles ADD COLUMN shards INTEGER NOT NULL DEFAULT 0;

-- Enable RLS on all new tables
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_claims ENABLE ROW LEVEL SECURITY;

-- RLS Policies for habits
CREATE POLICY "Users can view own habits" ON public.habits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habits" ON public.habits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own habits" ON public.habits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own habits" ON public.habits FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for habit_logs
CREATE POLICY "Users can view own habit_logs" ON public.habit_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habit_logs" ON public.habit_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own habit_logs" ON public.habit_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own habit_logs" ON public.habit_logs FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for rewards
CREATE POLICY "Users can view own rewards" ON public.rewards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own rewards" ON public.rewards FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own rewards" ON public.rewards FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own rewards" ON public.rewards FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for reward_claims
CREATE POLICY "Users can view own reward_claims" ON public.reward_claims FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own reward_claims" ON public.reward_claims FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to increment habit counter and grant XP/Shards when completed
CREATE OR REPLACE FUNCTION public.increment_habit(p_habit_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;

-- Function to claim a reward
CREATE OR REPLACE FUNCTION public.claim_reward(p_reward_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_reward rewards%ROWTYPE;
  v_profile profiles%ROWTYPE;
BEGIN
  -- Get the reward
  SELECT * INTO v_reward FROM rewards WHERE id = p_reward_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Recompensa não encontrada');
  END IF;
  
  -- Get current profile
  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  
  -- Check if user has enough shards
  IF v_profile.shards < v_reward.shard_cost THEN
    RETURN json_build_object('success', false, 'error', 'Shards insuficientes');
  END IF;
  
  -- Deduct shards
  UPDATE profiles 
  SET shards = shards - v_reward.shard_cost
  WHERE id = auth.uid();
  
  -- Record the claim
  INSERT INTO reward_claims (reward_id, user_id, shards_spent)
  VALUES (p_reward_id, auth.uid(), v_reward.shard_cost);
  
  RETURN json_build_object(
    'success', true,
    'shards_spent', v_reward.shard_cost,
    'new_shards', v_profile.shards - v_reward.shard_cost
  );
END;
$$;

-- Update complete_task to also grant shards
CREATE OR REPLACE FUNCTION public.complete_task(task_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_task tasks%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_new_xp INTEGER;
  v_new_level INTEGER;
  v_new_shards INTEGER;
  v_shards_gained INTEGER;
  v_leveled_up BOOLEAN := FALSE;
  v_xp_needed INTEGER;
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
  
  -- Calculate shards based on difficulty (Fácil=2, Média=5, Difícil=10)
  CASE v_task.difficulty
    WHEN 'Fácil' THEN v_shards_gained := 2;
    WHEN 'Média' THEN v_shards_gained := 5;
    WHEN 'Difícil' THEN v_shards_gained := 10;
    ELSE v_shards_gained := 2;
  END CASE;
  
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
  
  -- Update profile
  UPDATE profiles 
  SET xp = v_new_xp, level = v_new_level, shards = v_new_shards
  WHERE id = auth.uid();
  
  RETURN json_build_object(
    'success', true, 
    'xp_gained', v_task.xp_reward,
    'shards_gained', v_shards_gained,
    'new_xp', v_new_xp,
    'new_level', v_new_level,
    'new_shards', v_new_shards,
    'leveled_up', v_leveled_up
  );
END;
$$;
-- Create app_role enum for difficulty, category, etc.
CREATE TYPE public.task_difficulty AS ENUM ('Fácil', 'Média', 'Difícil');
CREATE TYPE public.task_type AS ENUM ('Única', 'Diária', 'Semanal');
CREATE TYPE public.task_status AS ENUM ('Pendente', 'Concluída');
CREATE TYPE public.goal_status AS ENUM ('Ativa', 'Concluída');
CREATE TYPE public.goal_category AS ENUM ('Pessoal', 'Profissional');

-- 1) Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar TEXT DEFAULT 'default',
  level INTEGER DEFAULT 1 NOT NULL,
  xp INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- 2) Goals table
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category public.goal_category NOT NULL DEFAULT 'Pessoal',
  description TEXT,
  status public.goal_status NOT NULL DEFAULT 'Ativa',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on goals
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- RLS policies for goals
CREATE POLICY "Users can view own goals"
  ON public.goals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals"
  ON public.goals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals"
  ON public.goals FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own goals"
  ON public.goals FOR DELETE
  USING (auth.uid() = user_id);

-- 3) Tasks table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  difficulty public.task_difficulty NOT NULL DEFAULT 'Fácil',
  xp_reward INTEGER NOT NULL DEFAULT 10,
  type public.task_type NOT NULL DEFAULT 'Única',
  due_date DATE,
  status public.task_status NOT NULL DEFAULT 'Pendente',
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- RLS policies for tasks
CREATE POLICY "Users can view own tasks"
  ON public.tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tasks"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON public.tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Function to handle XP and level-up when completing a task
CREATE OR REPLACE FUNCTION public.complete_task(task_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_task tasks%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_new_xp INTEGER;
  v_new_level INTEGER;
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
  
  -- Calculate new XP and level
  v_new_xp := v_profile.xp + v_task.xp_reward;
  v_new_level := v_profile.level;
  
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
  SET xp = v_new_xp, level = v_new_level 
  WHERE id = auth.uid();
  
  RETURN json_build_object(
    'success', true, 
    'xp_gained', v_task.xp_reward,
    'new_xp', v_new_xp,
    'new_level', v_new_level,
    'leveled_up', v_leveled_up
  );
END;
$$;

-- Function to reset daily tasks at midnight
CREATE OR REPLACE FUNCTION public.reset_daily_tasks()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE tasks 
  SET status = 'Pendente', completed_at = NULL 
  WHERE type = 'Diária' 
    AND status = 'Concluída' 
    AND completed_at < CURRENT_DATE;
END;
$$;
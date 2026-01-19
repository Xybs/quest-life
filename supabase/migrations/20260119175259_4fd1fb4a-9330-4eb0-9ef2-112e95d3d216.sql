-- Create base table
CREATE TABLE public.base (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Acampamento',
  level INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create base_structures table
CREATE TABLE public.base_structures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  base_id UUID NOT NULL REFERENCES public.base(id) ON DELETE CASCADE,
  structure_key TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 3),
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, structure_key)
);

-- Create attributes table
CREATE TABLE public.attributes (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
  strength INTEGER NOT NULL DEFAULT 1 CHECK (strength >= 1 AND strength <= 20),
  resilience INTEGER NOT NULL DEFAULT 1 CHECK (resilience >= 1 AND resilience <= 20),
  intellect INTEGER NOT NULL DEFAULT 1 CHECK (intellect >= 1 AND intellect <= 20),
  focus INTEGER NOT NULL DEFAULT 1 CHECK (focus >= 1 AND focus <= 20),
  vitality INTEGER NOT NULL DEFAULT 1 CHECK (vitality >= 1 AND vitality <= 20),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create attribute_milestones table to track which milestones were achieved
CREATE TABLE public.attribute_milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  milestone_key TEXT NOT NULL,
  achieved_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, milestone_key)
);

-- Enable RLS on all tables
ALTER TABLE public.base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.base_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attribute_milestones ENABLE ROW LEVEL SECURITY;

-- RLS policies for base
CREATE POLICY "Users can view own base" ON public.base FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own base" ON public.base FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own base" ON public.base FOR UPDATE USING (auth.uid() = user_id);

-- RLS policies for base_structures
CREATE POLICY "Users can view own structures" ON public.base_structures FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own structures" ON public.base_structures FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own structures" ON public.base_structures FOR UPDATE USING (auth.uid() = user_id);

-- RLS policies for attributes
CREATE POLICY "Users can view own attributes" ON public.attributes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own attributes" ON public.attributes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own attributes" ON public.attributes FOR UPDATE USING (auth.uid() = user_id);

-- RLS policies for attribute_milestones
CREATE POLICY "Users can view own milestones" ON public.attribute_milestones FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own milestones" ON public.attribute_milestones FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to initialize base and attributes for a user
CREATE OR REPLACE FUNCTION public.initialize_player_rpg(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_base_id UUID;
BEGIN
  -- Create base if not exists
  INSERT INTO base (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING
  RETURNING id INTO v_base_id;
  
  -- Get base_id if it was already created
  IF v_base_id IS NULL THEN
    SELECT id INTO v_base_id FROM base WHERE user_id = p_user_id;
  END IF;
  
  -- Create campfire structure if not exists
  INSERT INTO base_structures (user_id, base_id, structure_key)
  VALUES (p_user_id, v_base_id, 'campfire')
  ON CONFLICT (user_id, structure_key) DO NOTHING;
  
  -- Create attributes if not exists
  INSERT INTO attributes (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Function to check and update structure levels based on streak
CREATE OR REPLACE FUNCTION public.check_structure_progression(p_user_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile profiles%ROWTYPE;
  v_structure base_structures%ROWTYPE;
  v_new_level INTEGER;
  v_level_changed BOOLEAN := FALSE;
BEGIN
  -- Get profile with current streak
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Profile not found');
  END IF;
  
  -- Get campfire structure
  SELECT * INTO v_structure FROM base_structures 
  WHERE user_id = p_user_id AND structure_key = 'campfire';
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Structure not found');
  END IF;
  
  -- Calculate new level based on current streak
  IF v_profile.current_streak >= 21 THEN
    v_new_level := 3;
  ELSIF v_profile.current_streak >= 7 THEN
    v_new_level := 2;
  ELSE
    v_new_level := 1;
  END IF;
  
  -- Structure level never decreases
  IF v_new_level > v_structure.level THEN
    UPDATE base_structures
    SET level = v_new_level, is_active = true, updated_at = now()
    WHERE id = v_structure.id;
    v_level_changed := TRUE;
  END IF;
  
  -- Update is_active based on current streak meeting level requirement
  IF v_profile.current_streak >= 7 AND v_structure.level >= 2 THEN
    UPDATE base_structures SET is_active = true WHERE id = v_structure.id;
  ELSIF v_structure.level >= 2 THEN
    UPDATE base_structures SET is_active = false WHERE id = v_structure.id;
  END IF;
  
  RETURN json_build_object(
    'success', true,
    'new_level', GREATEST(v_new_level, v_structure.level),
    'level_changed', v_level_changed,
    'is_active', v_profile.current_streak >= 7 OR v_structure.level = 1
  );
END;
$$;

-- Function to check and update attribute progression
CREATE OR REPLACE FUNCTION public.check_attribute_progression(p_user_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile profiles%ROWTYPE;
  v_attributes attributes%ROWTYPE;
  v_updates JSONB := '{}';
  v_milestone_exists BOOLEAN;
BEGIN
  -- Get profile
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Profile not found');
  END IF;
  
  -- Get or create attributes
  SELECT * INTO v_attributes FROM attributes WHERE user_id = p_user_id;
  IF NOT FOUND THEN
    INSERT INTO attributes (user_id) VALUES (p_user_id);
    SELECT * INTO v_attributes FROM attributes WHERE user_id = p_user_id;
  END IF;
  
  -- Check Resistência milestone: 7 days streak
  SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = 'resilience_7days') INTO v_milestone_exists;
  IF NOT v_milestone_exists AND v_profile.current_streak >= 7 AND v_attributes.resilience < 20 THEN
    UPDATE attributes SET resilience = resilience + 1, updated_at = now() WHERE user_id = p_user_id;
    INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, 'resilience_7days');
    v_updates := v_updates || '{"resilience_7days": true}';
  END IF;
  
  -- Check Resistência milestone: 21 days streak
  SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = 'resilience_21days') INTO v_milestone_exists;
  IF NOT v_milestone_exists AND v_profile.current_streak >= 21 AND v_attributes.resilience < 20 THEN
    UPDATE attributes SET resilience = resilience + 1, updated_at = now() WHERE user_id = p_user_id;
    INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, 'resilience_21days');
    v_updates := v_updates || '{"resilience_21days": true}';
  END IF;
  
  RETURN json_build_object(
    'success', true,
    'updates', v_updates
  );
END;
$$;

-- Function to get campfire XP bonus multiplier
CREATE OR REPLACE FUNCTION public.get_campfire_xp_bonus(p_user_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_structure base_structures%ROWTYPE;
BEGIN
  SELECT * INTO v_structure FROM base_structures 
  WHERE user_id = p_user_id AND structure_key = 'campfire';
  
  IF NOT FOUND OR NOT v_structure.is_active THEN
    RETURN 1.0;
  END IF;
  
  -- Level 2+: +5% XP bonus when active
  IF v_structure.level >= 2 AND v_structure.is_active THEN
    RETURN 1.05;
  END IF;
  
  RETURN 1.0;
END;
$$;
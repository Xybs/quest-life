-- Update check_attribute_progression to change Força rule to 5 days with Força tasks/habits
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
  v_week_start DATE;
  v_total_tasks_this_week INTEGER;
  v_completed_tasks_this_week INTEGER;
  v_intellect_days INTEGER;
  v_vitality_days INTEGER;
  v_strength_days INTEGER;
  v_current_milestone TEXT;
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
  
  -- Calculate week start (Monday)
  v_week_start := date_trunc('week', CURRENT_DATE)::DATE;
  
  -- =====================
  -- RESISTÊNCIA (Streak-based)
  -- =====================
  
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
  
  -- =====================
  -- FORÇA (5 different days with Força tasks/habits completed)
  -- =====================
  
  -- Count distinct days with Força category tasks completed
  SELECT COUNT(DISTINCT DATE(completed_at)) INTO v_strength_days
  FROM tasks
  WHERE user_id = p_user_id
    AND attribute_category = 'Força'
    AND status = 'Concluída';
  
  -- Add habit completions
  SELECT v_strength_days + COUNT(DISTINCT log_date) INTO v_strength_days
  FROM habit_logs hl
  JOIN habits h ON hl.habit_id = h.id
  WHERE hl.user_id = p_user_id
    AND h.attribute_category = 'Força'
    AND hl.completed = true;
  
  -- Award +1 strength for every 5 days milestone reached
  FOR i IN 1..4 LOOP
    v_current_milestone := 'strength_' || (i * 5) || 'days';
    SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = v_current_milestone) INTO v_milestone_exists;
    IF NOT v_milestone_exists AND v_strength_days >= (i * 5) AND v_attributes.strength < 20 THEN
      UPDATE attributes SET strength = strength + 1, updated_at = now() WHERE user_id = p_user_id;
      INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, v_current_milestone);
      v_updates := v_updates || jsonb_build_object(v_current_milestone, true);
      -- Refresh attributes after update
      SELECT * INTO v_attributes FROM attributes WHERE user_id = p_user_id;
    END IF;
  END LOOP;
  
  -- =====================
  -- INTELECTO (5 different days with Intelecto tasks/habits completed)
  -- =====================
  
  -- Count distinct days with Intelecto category tasks completed
  SELECT COUNT(DISTINCT DATE(completed_at)) INTO v_intellect_days
  FROM tasks
  WHERE user_id = p_user_id
    AND attribute_category = 'Intelecto'
    AND status = 'Concluída';
  
  -- Add habit completions
  SELECT v_intellect_days + COUNT(DISTINCT log_date) INTO v_intellect_days
  FROM habit_logs hl
  JOIN habits h ON hl.habit_id = h.id
  WHERE hl.user_id = p_user_id
    AND h.attribute_category = 'Intelecto'
    AND hl.completed = true;
  
  -- Award +1 intellect for every 5 days milestone reached
  FOR i IN 1..4 LOOP
    v_current_milestone := 'intellect_' || (i * 5) || 'days';
    SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = v_current_milestone) INTO v_milestone_exists;
    IF NOT v_milestone_exists AND v_intellect_days >= (i * 5) AND v_attributes.intellect < 20 THEN
      UPDATE attributes SET intellect = intellect + 1, updated_at = now() WHERE user_id = p_user_id;
      INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, v_current_milestone);
      v_updates := v_updates || jsonb_build_object(v_current_milestone, true);
      -- Refresh attributes after update
      SELECT * INTO v_attributes FROM attributes WHERE user_id = p_user_id;
    END IF;
  END LOOP;
  
  -- =====================
  -- FOCO (80% task completion in a week)
  -- =====================
  
  -- Count total and completed tasks this week
  SELECT 
    COUNT(*) FILTER (WHERE status = 'Concluída' AND completed_at >= v_week_start),
    COUNT(*) 
  INTO v_completed_tasks_this_week, v_total_tasks_this_week
  FROM tasks
  WHERE user_id = p_user_id
    AND (
      (type = 'Diária') OR 
      (type = 'Semanal') OR
      (type = 'Única' AND created_at >= v_week_start)
    );
  
  v_current_milestone := 'focus_week_' || to_char(v_week_start, 'YYYYMMDD');
  
  SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = v_current_milestone) INTO v_milestone_exists;
  IF NOT v_milestone_exists 
     AND v_total_tasks_this_week >= 5 -- Minimum 5 tasks to qualify
     AND v_completed_tasks_this_week >= (v_total_tasks_this_week * 0.8)
     AND v_attributes.focus < 20 THEN
    UPDATE attributes SET focus = focus + 1, updated_at = now() WHERE user_id = p_user_id;
    INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, v_current_milestone);
    v_updates := v_updates || jsonb_build_object('focus_week', true);
  END IF;
  
  -- =====================
  -- VITALIDADE (5 different days with Vitalidade tasks/habits completed)
  -- =====================
  
  -- Count distinct days with Vitalidade category tasks completed
  SELECT COUNT(DISTINCT DATE(completed_at)) INTO v_vitality_days
  FROM tasks
  WHERE user_id = p_user_id
    AND attribute_category = 'Vitalidade'
    AND status = 'Concluída';
  
  -- Add habit completions
  SELECT v_vitality_days + COUNT(DISTINCT log_date) INTO v_vitality_days
  FROM habit_logs hl
  JOIN habits h ON hl.habit_id = h.id
  WHERE hl.user_id = p_user_id
    AND h.attribute_category = 'Vitalidade'
    AND hl.completed = true;
  
  -- Award +1 vitality for every 5 days milestone reached
  FOR i IN 1..4 LOOP
    v_current_milestone := 'vitality_' || (i * 5) || 'days';
    SELECT EXISTS(SELECT 1 FROM attribute_milestones WHERE user_id = p_user_id AND milestone_key = v_current_milestone) INTO v_milestone_exists;
    IF NOT v_milestone_exists AND v_vitality_days >= (i * 5) AND v_attributes.vitality < 20 THEN
      UPDATE attributes SET vitality = vitality + 1, updated_at = now() WHERE user_id = p_user_id;
      INSERT INTO attribute_milestones (user_id, milestone_key) VALUES (p_user_id, v_current_milestone);
      v_updates := v_updates || jsonb_build_object(v_current_milestone, true);
      -- Refresh attributes after update
      SELECT * INTO v_attributes FROM attributes WHERE user_id = p_user_id;
    END IF;
  END LOOP;
  
  RETURN json_build_object(
    'success', true,
    'updates', v_updates,
    'stats', jsonb_build_object(
      'strength_days', v_strength_days,
      'intellect_days', v_intellect_days,
      'vitality_days', v_vitality_days,
      'focus_completion', CASE WHEN v_total_tasks_this_week > 0 THEN round((v_completed_tasks_this_week::numeric / v_total_tasks_this_week) * 100) ELSE 0 END
    )
  );
END;
$$;
-- Fix RLS policies to explicitly block anonymous access by targeting 'authenticated' role
-- This prevents anonymous users from accessing any user data tables

-- PROFILES TABLE
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- TASKS TABLE
DROP POLICY IF EXISTS "Users can view own tasks" ON public.tasks;
CREATE POLICY "Users can view own tasks" ON public.tasks
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own tasks" ON public.tasks;
CREATE POLICY "Users can insert own tasks" ON public.tasks
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own tasks" ON public.tasks;
CREATE POLICY "Users can update own tasks" ON public.tasks
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own tasks" ON public.tasks;
CREATE POLICY "Users can delete own tasks" ON public.tasks
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Apply same fix to all other user data tables for consistency

-- GOALS
DROP POLICY IF EXISTS "Users can view own goals" ON public.goals;
CREATE POLICY "Users can view own goals" ON public.goals
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own goals" ON public.goals;
CREATE POLICY "Users can insert own goals" ON public.goals
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own goals" ON public.goals;
CREATE POLICY "Users can update own goals" ON public.goals
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own goals" ON public.goals;
CREATE POLICY "Users can delete own goals" ON public.goals
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- HABITS
DROP POLICY IF EXISTS "Users can view own habits" ON public.habits;
CREATE POLICY "Users can view own habits" ON public.habits
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own habits" ON public.habits;
CREATE POLICY "Users can insert own habits" ON public.habits
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own habits" ON public.habits;
CREATE POLICY "Users can update own habits" ON public.habits
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own habits" ON public.habits;
CREATE POLICY "Users can delete own habits" ON public.habits
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- HABIT_LOGS
DROP POLICY IF EXISTS "Users can view own habit_logs" ON public.habit_logs;
CREATE POLICY "Users can view own habit_logs" ON public.habit_logs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own habit_logs" ON public.habit_logs;
CREATE POLICY "Users can insert own habit_logs" ON public.habit_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own habit_logs" ON public.habit_logs;
CREATE POLICY "Users can update own habit_logs" ON public.habit_logs
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own habit_logs" ON public.habit_logs;
CREATE POLICY "Users can delete own habit_logs" ON public.habit_logs
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- REWARDS
DROP POLICY IF EXISTS "Users can view own rewards" ON public.rewards;
CREATE POLICY "Users can view own rewards" ON public.rewards
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own rewards" ON public.rewards;
CREATE POLICY "Users can insert own rewards" ON public.rewards
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own rewards" ON public.rewards;
CREATE POLICY "Users can update own rewards" ON public.rewards
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own rewards" ON public.rewards;
CREATE POLICY "Users can delete own rewards" ON public.rewards
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- REWARD_CLAIMS
DROP POLICY IF EXISTS "Users can view own reward_claims" ON public.reward_claims;
CREATE POLICY "Users can view own reward_claims" ON public.reward_claims
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own reward_claims" ON public.reward_claims;
CREATE POLICY "Users can insert own reward_claims" ON public.reward_claims
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- XP_HISTORY
DROP POLICY IF EXISTS "Users can view own xp_history" ON public.xp_history;
CREATE POLICY "Users can view own xp_history" ON public.xp_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own xp_history" ON public.xp_history;
CREATE POLICY "Users can insert own xp_history" ON public.xp_history
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- AVATAR
DROP POLICY IF EXISTS "Users can view own avatar" ON public.avatar;
CREATE POLICY "Users can view own avatar" ON public.avatar
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own avatar" ON public.avatar;
CREATE POLICY "Users can insert own avatar" ON public.avatar
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own avatar" ON public.avatar;
CREATE POLICY "Users can update own avatar" ON public.avatar
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- BASE
DROP POLICY IF EXISTS "Users can view own base" ON public.base;
CREATE POLICY "Users can view own base" ON public.base
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own base" ON public.base;
CREATE POLICY "Users can insert own base" ON public.base
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own base" ON public.base;
CREATE POLICY "Users can update own base" ON public.base
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- BASE_STRUCTURES
DROP POLICY IF EXISTS "Users can view own structures" ON public.base_structures;
CREATE POLICY "Users can view own structures" ON public.base_structures
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own structures" ON public.base_structures;
CREATE POLICY "Users can insert own structures" ON public.base_structures
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own structures" ON public.base_structures;
CREATE POLICY "Users can update own structures" ON public.base_structures
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ATTRIBUTES
DROP POLICY IF EXISTS "Users can view own attributes" ON public.attributes;
CREATE POLICY "Users can view own attributes" ON public.attributes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own attributes" ON public.attributes;
CREATE POLICY "Users can insert own attributes" ON public.attributes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own attributes" ON public.attributes;
CREATE POLICY "Users can update own attributes" ON public.attributes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ATTRIBUTE_MILESTONES
DROP POLICY IF EXISTS "Users can view own milestones" ON public.attribute_milestones;
CREATE POLICY "Users can view own milestones" ON public.attribute_milestones
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own milestones" ON public.attribute_milestones;
CREATE POLICY "Users can insert own milestones" ON public.attribute_milestones
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- NPC_STATE
DROP POLICY IF EXISTS "Users can view their own npc_state" ON public.npc_state;
CREATE POLICY "Users can view their own npc_state" ON public.npc_state
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own npc_state" ON public.npc_state;
CREATE POLICY "Users can insert their own npc_state" ON public.npc_state
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own npc_state" ON public.npc_state;
CREATE POLICY "Users can update their own npc_state" ON public.npc_state
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- MENTOR_LOG
DROP POLICY IF EXISTS "Users can view their own mentor_log" ON public.mentor_log;
CREATE POLICY "Users can view their own mentor_log" ON public.mentor_log
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own mentor_log" ON public.mentor_log;
CREATE POLICY "Users can insert their own mentor_log" ON public.mentor_log
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
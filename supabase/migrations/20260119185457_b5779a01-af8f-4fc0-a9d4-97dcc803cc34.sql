-- Create NPC state table for mentor progression
CREATE TABLE public.npc_state (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  mentor_stage INTEGER NOT NULL DEFAULT 1,
  last_interaction_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.npc_state ENABLE ROW LEVEL SECURITY;

-- RLS Policies - users can only access their own npc_state
CREATE POLICY "Users can view their own npc_state"
ON public.npc_state FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own npc_state"
ON public.npc_state FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own npc_state"
ON public.npc_state FOR UPDATE
USING (auth.uid() = user_id);

-- Create table to track mentor messages that have been shown
CREATE TABLE public.mentor_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_key TEXT NOT NULL,
  message_content TEXT NOT NULL,
  shown_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentor_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies - users can only access their own mentor_log
CREATE POLICY "Users can view their own mentor_log"
ON public.mentor_log FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own mentor_log"
ON public.mentor_log FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Index for faster lookups
CREATE INDEX idx_mentor_log_user_id ON public.mentor_log(user_id);
CREATE INDEX idx_mentor_log_message_key ON public.mentor_log(user_id, message_key);
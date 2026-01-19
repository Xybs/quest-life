-- Add column to track when class was last changed
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS class_changed_at TIMESTAMPTZ DEFAULT NULL;

-- Update default for shield_active to be false for new users
ALTER TABLE public.profiles 
ALTER COLUMN shield_active SET DEFAULT FALSE;

-- Reset existing users who have shield_active true but are not Tank class
UPDATE public.profiles 
SET shield_active = FALSE 
WHERE class != 'Tank' AND shield_active = TRUE;
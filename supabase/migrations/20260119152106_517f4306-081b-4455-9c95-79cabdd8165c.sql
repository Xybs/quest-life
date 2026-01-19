-- Add password_temporary column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS password_temporary BOOLEAN DEFAULT FALSE;
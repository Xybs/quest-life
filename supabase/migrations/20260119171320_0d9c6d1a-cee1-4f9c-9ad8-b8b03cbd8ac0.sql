-- Add blocked field to profiles table for payment rejection handling
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS blocked boolean NOT NULL DEFAULT false;

-- Add blocked_at timestamp to track when the block occurred
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS blocked_at timestamp with time zone;

-- Add blocked_reason to store the reason for blocking
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS blocked_reason text;
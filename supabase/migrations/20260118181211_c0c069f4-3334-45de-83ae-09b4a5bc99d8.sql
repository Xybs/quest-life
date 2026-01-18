-- Add initialized column to profiles table to prevent race condition
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS initialized boolean NOT NULL DEFAULT false;
-- Create enum for attribute category
CREATE TYPE public.attribute_category AS ENUM ('Força', 'Resistência', 'Intelecto', 'Foco', 'Vitalidade');

-- Add attribute_category column to tasks table
ALTER TABLE public.tasks ADD COLUMN attribute_category public.attribute_category DEFAULT NULL;

-- Add attribute_category column to habits table
ALTER TABLE public.habits ADD COLUMN attribute_category public.attribute_category DEFAULT NULL;

-- Add comment explaining usage
COMMENT ON COLUMN public.tasks.attribute_category IS 'Links the task to an attribute for progression tracking';
COMMENT ON COLUMN public.habits.attribute_category IS 'Links the habit to an attribute for progression tracking';
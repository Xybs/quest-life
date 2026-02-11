-- QuestLife Local Development Seed Data
-- This file is automatically run by `supabase db reset`

-- Admin user credentials:
-- Email: admin@questlife.local
-- Password: admin123

-- Create admin user in auth.users
INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'admin@questlife.local',
  crypt('admin123', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Admin"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Create identity for the admin user
INSERT INTO auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  jsonb_build_object('sub', 'a0000000-0000-0000-0000-000000000001', 'email', 'admin@questlife.local'),
  'email',
  'a0000000-0000-0000-0000-000000000001',
  NOW(),
  NOW(),
  NOW()
) ON CONFLICT (provider_id, provider) DO NOTHING;

-- Create admin profile
INSERT INTO public.profiles (
  id,
  name,
  level,
  xp,
  shards,
  current_streak,
  longest_streak,
  hp,
  shield_active,
  is_admin,
  class,
  initialized
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Admin',
  1,
  0,
  100,
  0,
  0,
  50,
  true,
  true,
  'Dano',
  true
) ON CONFLICT (id) DO UPDATE SET is_admin = true;

-- Create admin avatar
INSERT INTO public.avatar (
  user_id,
  gender,
  base_id,
  hair_id,
  top_id,
  bottom_id,
  boots_id,
  palette_skin,
  palette_top,
  palette_bottom,
  palette_boots,
  background_color
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Masculino',
  'base_m_01',
  'hair_m_01',
  'top_01',
  'pants_01',
  'boots_01',
  'skin_01',
  'top_pal_01',
  'bottom_pal_01',
  'boots_pal_01',
  '#ef4444'
) ON CONFLICT (user_id) DO NOTHING;

-- Initialize admin RPG data (base, structures, attributes)
DO $$
BEGIN
  INSERT INTO public.base (user_id, name, level)
  VALUES ('a0000000-0000-0000-0000-000000000001', 'Admin Base', 1)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.base_structures (user_id, base_id, structure_key, level, is_active)
  SELECT
    'a0000000-0000-0000-0000-000000000001',
    id,
    'campfire',
    1,
    true
  FROM public.base
  WHERE user_id = 'a0000000-0000-0000-0000-000000000001'
  ON CONFLICT (user_id, structure_key) DO NOTHING;

  INSERT INTO public.attributes (user_id, strength, resilience, intellect, focus, vitality)
  VALUES ('a0000000-0000-0000-0000-000000000001', 1, 1, 1, 1, 1)
  ON CONFLICT (user_id) DO NOTHING;
END $$;

-- Create sample tasks for the admin user (no ON CONFLICT - these tables don't have unique constraints)
INSERT INTO public.tasks (user_id, title, type, difficulty, xp_reward, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Testar funcionalidade de admin', 'Diária', 'Fácil', 10, 'Pendente'),
  ('a0000000-0000-0000-0000-000000000001', 'Verificar sistema de XP', 'Diária', 'Média', 25, 'Pendente'),
  ('a0000000-0000-0000-0000-000000000001', 'Testar bônus de fragmentos', 'Diária', 'Difícil', 50, 'Pendente');

-- Create a sample habit
INSERT INTO public.habits (user_id, title, description, frequency, target_count, xp_reward) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Teste de hábito', 'Hábito para testar o sistema', 'Diário', 1, 15);

-- Create a sample goal
INSERT INTO public.goals (user_id, title, category, description, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Testar todas as funcionalidades', 'Profissional', 'Garantir que o sistema funciona corretamente', 'Ativa');

-- Create a sample reward
INSERT INTO public.rewards (user_id, title, description, shard_cost) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Recompensa de teste', 'Uma recompensa para testar o sistema', 50);

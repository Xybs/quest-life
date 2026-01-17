// QuestLife Database Types

export type TaskDifficulty = 'Fácil' | 'Média' | 'Difícil';
export type TaskType = 'Única' | 'Diária' | 'Semanal';
export type TaskStatus = 'Pendente' | 'Concluída';
export type GoalStatus = 'Ativa' | 'Concluída';
export type GoalCategory = 'Pessoal' | 'Profissional';
export type HabitFrequency = 'Diário' | 'Semanal';
export type CharacterClass = 'Healer' | 'Tank' | 'Dano';

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  shards: number;
  current_streak: number;
  longest_streak: number;
  last_task_completed_at: string | null;
  class: CharacterClass;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  category: GoalCategory;
  description: string | null;
  status: GoalStatus;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  goal_id: string | null;
  title: string;
  difficulty: TaskDifficulty;
  xp_reward: number;
  type: TaskType;
  due_date: string | null;
  status: TaskStatus;
  completed_at: string | null;
  created_at: string;
  // Joined data
  goal?: Goal | null;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  frequency: HabitFrequency;
  target_count: number;
  xp_reward: number;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  log_date: string;
  current_count: number;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export interface HabitWithLog extends Habit {
  todayLog?: HabitLog | null;
}

export interface Reward {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  shard_cost: number;
  created_at: string;
}

export interface RewardClaim {
  id: string;
  reward_id: string;
  user_id: string;
  shards_spent: number;
  claimed_at: string;
}

export interface RewardWithClaims extends Reward {
  claims_count: number;
}

export interface XpHistory {
  id: string;
  user_id: string;
  source: string;
  xp_amount: number;
  created_at: string;
}

export type AvatarGender = 'Masculino' | 'Feminino';

export interface Avatar {
  user_id: string;
  // Legacy fields (kept for backward compatibility)
  body_color: string;
  shirt_color: string;
  pants_color: string;
  shorts: boolean;
  shoes_color: string;
  background_color: string;
  weapon_id: string | null;
  // New FF1-style fields
  gender: AvatarGender;
  base_id: string;
  hair_id: string;
  top_id: string;
  bottom_id: string;
  boots_id: string;
  palette_skin: string;
  palette_top: string;
  palette_bottom: string;
  palette_boots: string;
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface WeeklySummary {
  total_xp: number;
  tasks_completed: number;
  current_streak: number;
  longest_streak: number;
}

// XP rewards by difficulty
export const XP_BY_DIFFICULTY: Record<TaskDifficulty, number> = {
  'Fácil': 10,
  'Média': 25,
  'Difícil': 50,
};

// Shards rewards by difficulty
export const SHARDS_BY_DIFFICULTY: Record<TaskDifficulty, number> = {
  'Fácil': 2,
  'Média': 5,
  'Difícil': 10,
};

// Calculate XP needed for next level
export const getXpForNextLevel = (level: number): number => level * 100;

// Calculate progress percentage
export const getXpProgress = (xp: number, level: number): number => {
  const needed = getXpForNextLevel(level);
  return Math.min((xp / needed) * 100, 100);
};

// Character class info
export const CHARACTER_CLASSES: Record<CharacterClass, { name: string; emoji: string; description: string }> = {
  'Healer': { name: 'Curador', emoji: '💚', description: 'Especialista em recuperação e suporte' },
  'Tank': { name: 'Tanque', emoji: '🛡️', description: 'Resistente e protetor' },
  'Dano': { name: 'Dano', emoji: '⚔️', description: 'Focado em atacar e destruir' },
};

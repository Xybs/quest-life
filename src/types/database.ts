// QuestLife Database Types

export type TaskDifficulty = 'Fácil' | 'Média' | 'Difícil';
export type TaskType = 'Única' | 'Diária' | 'Semanal';
export type TaskStatus = 'Pendente' | 'Concluída';
export type GoalStatus = 'Ativa' | 'Concluída';
export type GoalCategory = 'Pessoal' | 'Profissional';
export type HabitFrequency = 'Diário' | 'Semanal';
export type CharacterClass = 'Healer' | 'Tank' | 'Dano';
export type AttributeCategory = 'Força' | 'Resistência' | 'Intelecto' | 'Foco' | 'Vitalidade';

// Attribute category info for UI
export const ATTRIBUTE_CATEGORIES: Record<AttributeCategory, { name: string; emoji: string; description: string }> = {
  'Força': { name: 'Força', emoji: '💪', description: 'Tarefas físicas e de esforço' },
  'Resistência': { name: 'Resistência', emoji: '🛡️', description: 'Tarefas de consistência e rotina' },
  'Intelecto': { name: 'Intelecto', emoji: '🧠', description: 'Estudo e aprendizado' },
  'Foco': { name: 'Foco', emoji: '🎯', description: 'Produtividade e concentração' },
  'Vitalidade': { name: 'Vitalidade', emoji: '❤️', description: 'Saúde e bem-estar' },
};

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
  hp: number;
  shield_active: boolean;
  shield_used_at: string | null;
  last_heal_at: string | null;
  initialized: boolean;
  class_changed_at: string | null;
  password_temporary: boolean | null;
  blocked: boolean;
  blocked_at: string | null;
  blocked_reason: string | null;
  is_admin: boolean;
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
  attribute_category: AttributeCategory | null;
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
  attribute_category: AttributeCategory | null;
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
export const CHARACTER_CLASSES: Record<CharacterClass, { name: string; emoji: string; description: string; bonus: string }> = {
  'Healer': { name: 'Curador', emoji: '💚', description: 'Especialista em recuperação e suporte', bonus: 'Recupera 5 HP 1x por dia' },
  'Tank': { name: 'Tanque', emoji: '🛡️', description: 'Resistente e protetor', bonus: 'Escudo de 1 dia protege o streak (recarrega em 5 dias)' },
  'Dano': { name: 'Dano', emoji: '⚔️', description: 'Focado em atacar e destruir', bonus: '+2% XP em todas as atividades' },
};

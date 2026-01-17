// QuestLife Database Types

export type TaskDifficulty = 'Fácil' | 'Média' | 'Difícil';
export type TaskType = 'Única' | 'Diária' | 'Semanal';
export type TaskStatus = 'Pendente' | 'Concluída';
export type GoalStatus = 'Ativa' | 'Concluída';
export type GoalCategory = 'Pessoal' | 'Profissional';

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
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

// XP rewards by difficulty
export const XP_BY_DIFFICULTY: Record<TaskDifficulty, number> = {
  'Fácil': 10,
  'Média': 25,
  'Difícil': 50,
};

// Calculate XP needed for next level
export const getXpForNextLevel = (level: number): number => level * 100;

// Calculate progress percentage
export const getXpProgress = (xp: number, level: number): number => {
  const needed = getXpForNextLevel(level);
  return Math.min((xp / needed) * 100, 100);
};

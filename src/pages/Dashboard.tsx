import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/hooks/useTasks';
import { useGoals } from '@/hooks/useGoals';
import { useHabits } from '@/hooks/useHabits';
import { useRewards } from '@/hooks/useRewards';
import { Task } from '@/types/database';
import type { HabitWithLog } from '@/types/database';
import Navigation from '@/components/Navigation';
import LevelBadge from '@/components/LevelBadge';
import XpProgressBar from '@/components/XpProgressBar';
import { ShardsBadge } from '@/components/ShardsBadge';
import StreakBadge from '@/components/StreakBadge';
import WeeklySummaryCard from '@/components/WeeklySummaryCard';
import AvatarCustomizer from '@/components/AvatarCustomizer';
import StreakRewardToast from '@/components/StreakRewardToast';
import TaskCard from '@/components/TaskCard';
import TaskFormDialog from '@/components/TaskFormDialog';
import GoalFormDialog from '@/components/GoalFormDialog';
import { HabitFormDialog } from '@/components/HabitFormDialog';
import { HabitCard } from '@/components/HabitCard';
import EmptyState from '@/components/EmptyState';
import Confetti from '@/components/Confetti';
import { Button } from '@/components/ui/button';
import { Plus, Target, ListTodo, Sparkles, Repeat, Gift } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

// Sample data for new users
const SAMPLE_GOALS = [
  { title: 'Melhorar minha saúde', description: 'Focar em hábitos saudáveis e exercícios', category: 'Pessoal' as const },
  { title: 'Aprender uma nova habilidade', description: 'Dedicar tempo para estudos diários', category: 'Profissional' as const },
];

const SAMPLE_HABITS = [
  { title: 'Beber 8 copos de água', description: 'Manter-se hidratado durante o dia', frequency: 'Diário' as const, target_count: 8, xp_reward: 15 },
  { title: 'Ler por 20 minutos', description: 'Desenvolver o hábito da leitura', frequency: 'Diário' as const, target_count: 1, xp_reward: 20 },
];

const SAMPLE_REWARDS = [
  { title: '🎬 Assistir um filme', description: 'Recompensa por uma semana produtiva', shard_cost: 30 },
  { title: '🍕 Pedir comida favorita', description: 'Celebrar conquistas importantes', shard_cost: 50 },
  { title: '🎮 1 hora de jogos', description: 'Relaxar após completar tarefas', shard_cost: 20 },
];

const Dashboard: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const { tasks, completeTask, createTask, updateTask } = useTasks();
  const { goals, createGoal } = useGoals();
  const { habits, incrementHabit, createHabit, updateHabit, deleteHabit } = useHabits();
  const { rewards, createReward } = useRewards();
  const { toast } = useToast();
  
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingHabit, setEditingHabit] = useState<HabitWithLog | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [levelUpAnimation, setLevelUpAnimation] = useState(false);
  const [streakReward, setStreakReward] = useState<{ streak: number; shards: number } | null>(null);

  const today = format(new Date(), 'yyyy-MM-dd');

  // Create sample data for new users - only once per user
  useEffect(() => {
    const initSampleData = async () => {
      if (!profile) return;
      
      // Check if we already initialized sample data for this user
      const storageKey = `questlife_initialized_${profile.id}`;
      const alreadyInitialized = localStorage.getItem(storageKey);
      
      if (alreadyInitialized) return;
      
      // Only create sample data if user is truly new (level 1, no XP, and no existing data)
      const isNewUser = profile.level === 1 && profile.xp === 0 && goals.length === 0 && habits.length === 0 && rewards.length === 0;
      
      // Wait for data to load - if loading is still in progress, don't run yet
      // We need all hooks to have finished loading
      if (isNewUser) {
        // Mark as initialized BEFORE creating data to prevent race conditions
        localStorage.setItem(storageKey, 'true');
        
        // Create sample goals
        for (const goal of SAMPLE_GOALS) {
          await createGoal(goal);
        }
        
        // Create sample habits
        for (const habit of SAMPLE_HABITS) {
          await createHabit(habit);
        }
        
        // Create sample rewards
        for (const reward of SAMPLE_REWARDS) {
          await createReward(reward);
        }
        
        toast({
          title: '🎉 Bem-vindo ao QuestLife!',
          description: 'Criamos algumas metas, hábitos e recompensas de exemplo para você começar!',
        });
      } else {
        // User has data or is not level 1, mark as initialized anyway
        localStorage.setItem(storageKey, 'true');
      }
    };
    
    initSampleData();
  }, [profile?.id, profile?.level, profile?.xp, goals.length, habits.length, rewards.length]);

  // Filter today's tasks
  const todayTasks = useMemo(() => {
    return tasks.filter(task => {
      if (task.status === 'Concluída') return false;
      if (task.type === 'Diária') return true;
      if (task.due_date === today) return true;
      return task.type === 'Única' && task.status === 'Pendente';
    }).slice(0, 6);
  }, [tasks, today]);

  // Filter today's habits (not completed)
  const todayHabits = useMemo(() => {
    return habits.filter(habit => !habit.todayLog?.completed).slice(0, 4);
  }, [habits]);

  const handleCompleteTask = async (taskId: string) => {
    const result = await completeTask(taskId);
    
    setShowConfetti(true);
    
    // Check for streak reward
    if (result.streakBonus && result.streakBonus > 0) {
      setStreakReward({ streak: result.newStreak || 0, shards: result.streakBonus });
    }
    
    // Refresh profile to update streak display
    await refreshProfile();
    
    if (result.leveledUp) {
      setLevelUpAnimation(true);
      setTimeout(() => setLevelUpAnimation(false), 2000);
      
      toast({
        title: '🎉 LEVEL UP!',
        description: `Você alcançou o nível ${result.newLevel}!`,
      });
    } else {
      toast({
        title: '✨ Tarefa concluída!',
        description: `+${result.xpGained} XP ganhos!`,
      });
    }
  };

  const handleIncrementHabit = async (habitId: string) => {
    const result = await incrementHabit(habitId);
    
    if (result?.completed) {
      setShowConfetti(true);
      
      if (result.leveled_up) {
        setLevelUpAnimation(true);
        setTimeout(() => setLevelUpAnimation(false), 2000);
      }
    }
  };

  const handleTaskSubmit = async (task: Partial<Task>) => {
    if (editingTask) {
      await updateTask(task);
    } else {
      await createTask(task);
    }
    setEditingTask(null);
  };

  const handleHabitSubmit = async (habit: {
    title: string;
    description?: string;
    frequency: 'Diário' | 'Semanal';
    target_count: number;
    xp_reward: number;
  }) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, habit);
    } else {
      await createHabit(habit);
    }
    setEditingHabit(null);
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen pb-8">
      <Navigation />
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {/* Streak Reward Toast */}
      {streakReward && (
        <StreakRewardToast
          streak={streakReward.streak}
          shardsEarned={streakReward.shards}
          onComplete={() => setStreakReward(null)}
        />
      )}
      
      <main className="container mx-auto px-4 pt-28 md:pt-24">
        {/* Welcome Header */}
        <div className="mb-8 fade-in-up">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Olá, {profile.name}! 👋
          </h1>
          <p className="text-muted-foreground">
            Continue sua jornada épica
          </p>
        </div>

        {/* Level Card with Streak */}
        <div className="glass-card p-6 mb-8 fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <LevelBadge level={profile.level} animate={levelUpAnimation} size="lg" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold">Seu progresso</h2>
              <p className="text-sm text-muted-foreground">
                Continue completando tarefas para subir de nível!
              </p>
            </div>
            <div className="flex items-center gap-4">
              <StreakBadge streak={profile.current_streak || 0} size="lg" />
              <ShardsBadge shards={profile.shards} size="lg" />
            </div>
          </div>
          <XpProgressBar xp={profile.xp} level={profile.level} />
        </div>

        {/* Weekly Summary */}
        <div className="mb-8 fade-in-up" style={{ animationDelay: '0.15s' }}>
          <WeeklySummaryCard />
        </div>

        {/* Avatar Section */}
        <div className="mb-8 fade-in-up" style={{ animationDelay: '0.2s' }}>
          <AvatarCustomizer />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 fade-in-up" style={{ animationDelay: '0.25s' }}>
          <Button
            onClick={() => setShowGoalForm(true)}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2 hover:border-primary hover:bg-primary/5"
          >
            <Target className="h-6 w-6 text-primary" />
            <span>+ Nova Meta</span>
          </Button>
          <Button
            onClick={() => {
              setEditingTask(null);
              setShowTaskForm(true);
            }}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2 hover:border-accent hover:bg-accent/5"
          >
            <ListTodo className="h-6 w-6 text-accent" />
            <span>+ Nova Tarefa</span>
          </Button>
          <Button
            onClick={() => {
              setEditingHabit(null);
              setShowHabitForm(true);
            }}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2 hover:border-shard hover:bg-shard/5"
          >
            <Repeat className="h-6 w-6 text-shard" />
            <span>+ Novo Hábito</span>
          </Button>
          <Button
            onClick={() => window.location.href = '/recompensas'}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2 hover:border-purple-500 hover:bg-purple-500/5"
          >
            <Gift className="h-6 w-6 text-purple-500" />
            <span>Ver Recompensas</span>
          </Button>
        </div>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Today's Tasks */}
          <div className="fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Tarefas de hoje
              </h2>
              <span className="text-sm text-muted-foreground">
                {todayTasks.length} pendentes
              </span>
            </div>

            {todayTasks.length === 0 ? (
              <EmptyState
                icon={ListTodo}
                title="Nenhuma tarefa pendente!"
                description="Você completou todas as tarefas de hoje. Que tal adicionar uma nova?"
                action={
                  <Button
                    onClick={() => {
                      setEditingTask(null);
                      setShowTaskForm(true);
                    }}
                    className="btn-hero"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Tarefa
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {todayTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onComplete={handleCompleteTask}
                    onEdit={(t) => {
                      setEditingTask(t);
                      setShowTaskForm(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Today's Habits */}
          <div className="fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Repeat className="h-5 w-5 text-shard" />
                Hábitos do dia
              </h2>
              <span className="text-sm text-muted-foreground">
                {todayHabits.length} pendentes
              </span>
            </div>

            {habits.length === 0 ? (
              <EmptyState
                icon={Repeat}
                title="Nenhum hábito cadastrado!"
                description="Crie hábitos para desenvolver uma rotina saudável."
                action={
                  <Button
                    onClick={() => {
                      setEditingHabit(null);
                      setShowHabitForm(true);
                    }}
                    className="btn-hero"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Hábito
                  </Button>
                }
              />
            ) : todayHabits.length === 0 ? (
              <div className="glass-card p-6 text-center">
                <div className="text-4xl mb-2">🎉</div>
                <h3 className="font-medium mb-1">Todos os hábitos completos!</h3>
                <p className="text-sm text-muted-foreground">Parabéns! Você completou todos os hábitos de hoje.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onIncrement={handleIncrementHabit}
                    onEdit={(h) => {
                      setEditingHabit(h);
                      setShowHabitForm(true);
                    }}
                    onDelete={deleteHabit}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Dialogs */}
      <TaskFormDialog
        open={showTaskForm}
        onOpenChange={setShowTaskForm}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        goals={goals}
      />
      
      <GoalFormDialog
        open={showGoalForm}
        onOpenChange={setShowGoalForm}
        onSubmit={createGoal}
      />

      <HabitFormDialog
        open={showHabitForm}
        onOpenChange={setShowHabitForm}
        onSubmit={handleHabitSubmit}
        habit={editingHabit}
      />
    </div>
  );
};

export default Dashboard;

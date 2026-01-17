import React, { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/hooks/useTasks';
import { useGoals } from '@/hooks/useGoals';
import { Task } from '@/types/database';
import Navigation from '@/components/Navigation';
import LevelBadge from '@/components/LevelBadge';
import XpProgressBar from '@/components/XpProgressBar';
import TaskCard from '@/components/TaskCard';
import TaskFormDialog from '@/components/TaskFormDialog';
import GoalFormDialog from '@/components/GoalFormDialog';
import EmptyState from '@/components/EmptyState';
import Confetti from '@/components/Confetti';
import { Button } from '@/components/ui/button';
import { Plus, Target, ListTodo, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const { tasks, completeTask, createTask, updateTask } = useTasks();
  const { goals, createGoal } = useGoals();
  const { toast } = useToast();
  
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [levelUpAnimation, setLevelUpAnimation] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');

  // Filter today's tasks
  const todayTasks = useMemo(() => {
    return tasks.filter(task => {
      if (task.status === 'Concluída') return false;
      if (task.type === 'Diária') return true;
      if (task.due_date === today) return true;
      return task.type === 'Única' && task.status === 'Pendente';
    }).slice(0, 10);
  }, [tasks, today]);

  const handleCompleteTask = async (taskId: string) => {
    const result = await completeTask(taskId);
    
    setShowConfetti(true);
    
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

  const handleTaskSubmit = async (task: Partial<Task>) => {
    if (editingTask) {
      await updateTask(task);
    } else {
      await createTask(task);
    }
    setEditingTask(null);
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen pb-8">
      <Navigation />
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />
      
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

        {/* Level Card */}
        <div className="glass-card p-6 mb-8 fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <LevelBadge level={profile.level} animate={levelUpAnimation} size="lg" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold">Seu progresso</h2>
              <p className="text-sm text-muted-foreground">
                Continue completando tarefas para subir de nível!
              </p>
            </div>
          </div>
          <XpProgressBar xp={profile.xp} level={profile.level} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-8 fade-in-up" style={{ animationDelay: '0.2s' }}>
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
        </div>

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
    </div>
  );
};

export default Dashboard;

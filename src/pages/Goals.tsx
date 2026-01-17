import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { Goal } from '@/types/database';
import Navigation from '@/components/Navigation';
import GoalCard from '@/components/GoalCard';
import GoalFormDialog from '@/components/GoalFormDialog';
import EmptyState from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Target, Home, Briefcase } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Goals: React.FC = () => {
  const navigate = useNavigate();
  const { goals, loading, createGoal, updateGoal, deleteGoal, toggleGoalStatus } = useGoals();
  const { tasks } = useTasks();
  
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoalId, setDeletingGoalId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'Pessoal' | 'Profissional'>('all');

  // Count tasks per goal
  const taskCountByGoal = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(task => {
      if (task.goal_id) {
        counts[task.goal_id] = (counts[task.goal_id] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  // Filter goals by category
  const filteredGoals = useMemo(() => {
    if (activeTab === 'all') return goals;
    return goals.filter(g => g.category === activeTab);
  }, [goals, activeTab]);

  const handleSubmit = async (goal: Partial<Goal>) => {
    if (editingGoal) {
      await updateGoal(goal);
    } else {
      await createGoal(goal);
    }
    setEditingGoal(null);
  };

  const handleDelete = async () => {
    if (deletingGoalId) {
      await deleteGoal(deletingGoalId);
      setDeletingGoalId(null);
    }
  };

  const handleGoalClick = (goal: Goal) => {
    navigate(`/tarefas?meta=${goal.id}`);
  };

  return (
    <div className="min-h-screen pb-8">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-28 md:pt-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 fade-in-up">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Metas</h1>
            <p className="text-muted-foreground">
              Organize seus objetivos pessoais e profissionais
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingGoal(null);
              setShowForm(true);
            }}
            className="btn-hero"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Meta
          </Button>
        </div>

        {/* Category Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="mb-6 fade-in-up" style={{ animationDelay: '0.1s' }}>
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Todas
            </TabsTrigger>
            <TabsTrigger value="Pessoal" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Pessoal
            </TabsTrigger>
            <TabsTrigger value="Profissional" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Profissional
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Goals List */}
        <div className="fade-in-up" style={{ animationDelay: '0.2s' }}>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card p-4 animate-pulse">
                  <div className="h-6 bg-secondary rounded w-1/3 mb-2" />
                  <div className="h-4 bg-secondary rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : filteredGoals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Nenhuma meta encontrada"
              description={activeTab === 'all' 
                ? "Comece definindo suas metas pessoais e profissionais!" 
                : `Você ainda não tem metas ${activeTab === 'Pessoal' ? 'pessoais' : 'profissionais'}.`
              }
              action={
                <Button
                  onClick={() => {
                    setEditingGoal(null);
                    setShowForm(true);
                  }}
                  className="btn-hero"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Meta
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  taskCount={taskCountByGoal[goal.id] || 0}
                  onEdit={(g) => {
                    setEditingGoal(g);
                    setShowForm(true);
                  }}
                  onDelete={(id) => setDeletingGoalId(id)}
                  onToggleStatus={toggleGoalStatus}
                  onClick={() => handleGoalClick(goal)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Form Dialog */}
      <GoalFormDialog
        open={showForm}
        onOpenChange={setShowForm}
        onSubmit={handleSubmit}
        goal={editingGoal}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingGoalId} onOpenChange={() => setDeletingGoalId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir meta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. As tarefas associadas serão desvinculadas, mas não excluídas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Goals;

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTasks } from '@/hooks/useTasks';
import { useGoals } from '@/hooks/useGoals';
import { useAuth } from '@/contexts/AuthContext';
import { Task, TaskDifficulty, TaskStatus, TaskType } from '@/types/database';
import Navigation from '@/components/Navigation';
import TaskCard from '@/components/TaskCard';
import TaskFormDialog from '@/components/TaskFormDialog';
import EmptyState from '@/components/EmptyState';
import Confetti from '@/components/Confetti';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, ListTodo, Filter, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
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

const Tasks: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const goalFilter = searchParams.get('meta');
  
  const { tasks, loading, createTask, updateTask, deleteTask, completeTask } = useTasks();
  const { goals } = useGoals();
  const { profile } = useAuth();
  const { toast } = useToast();
  
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<TaskType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<TaskDifficulty | 'all'>('all');

  const filteredGoal = useMemo(() => {
    return goals.find(g => g.id === goalFilter);
  }, [goals, goalFilter]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (goalFilter && task.goal_id !== goalFilter) return false;
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (typeFilter !== 'all' && task.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && task.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [tasks, goalFilter, statusFilter, typeFilter, difficultyFilter]);

  const activeFiltersCount = [statusFilter, typeFilter, difficultyFilter].filter(f => f !== 'all').length + (goalFilter ? 1 : 0);

  const clearFilters = () => {
    setStatusFilter('all');
    setTypeFilter('all');
    setDifficultyFilter('all');
    setSearchParams({});
  };

  const isDanoClass = profile?.class === 'Dano';

  const handleCompleteTask = async (taskId: string) => {
    const result = await completeTask(taskId);
    setShowConfetti(true);
    
    if (result.leveledUp) {
      toast({
        title: '🎉 LEVEL UP!',
        description: `Você alcançou o nível ${result.newLevel}!`,
      });
    } else {
      const bonusText = isDanoClass ? ' (inclui bônus +2% Dano)' : '';
      toast({
        title: '✨ Tarefa concluída!',
        description: `+${result.xpGained} XP ganhos!${bonusText}`,
      });
    }
  };

  const handleSubmit = async (task: Partial<Task>) => {
    if (editingTask) {
      await updateTask(task);
    } else {
      await createTask(task);
    }
    setEditingTask(null);
  };

  const handleDelete = async () => {
    if (deletingTaskId) {
      await deleteTask(deletingTaskId);
      setDeletingTaskId(null);
    }
  };

  return (
    <div className="min-h-screen pb-8">
      <Navigation />
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      <main className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 fade-in-up">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">
              {filteredGoal ? (
                <>
                  {filteredGoal.category === 'Pessoal' ? '🏠' : '💼'} {filteredGoal.title}
                </>
              ) : (
                'Tarefas'
              )}
            </h1>
            <p className="text-muted-foreground">
              {filteredGoal 
                ? 'Tarefas desta meta'
                : 'Gerencie todas as suas tarefas'
              }
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingTask(null);
              setShowForm(true);
            }}
            className="bg-action-create text-action-create-foreground hover:bg-action-create/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Nova Tarefa</span>
            <span className="sm:hidden">Nova</span>
          </Button>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 mb-6 fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filtros</span>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-6 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3 mr-1" />
                Limpar ({activeFiltersCount})
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TaskStatus | 'all')}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="Pendente">Pendente</SelectItem>
                <SelectItem value="Concluída">Concluída</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TaskType | 'all')}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="Única">Única</SelectItem>
                <SelectItem value="Diária">Diária</SelectItem>
                <SelectItem value="Semanal">Semanal</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={(v) => setDifficultyFilter(v as TaskDifficulty | 'all')}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Dificuldade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas dificuldades</SelectItem>
                <SelectItem value="Fácil">⭐ Fácil</SelectItem>
                <SelectItem value="Média">⚡ Média</SelectItem>
                <SelectItem value="Difícil">🔥 Difícil</SelectItem>
              </SelectContent>
            </Select>

            {!goalFilter && (
              <Select 
                value={goalFilter || 'all'} 
                onValueChange={(v) => {
                  if (v === 'all') {
                    setSearchParams({});
                  } else {
                    setSearchParams({ meta: v });
                  }
                }}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Meta" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as metas</SelectItem>
                  {goals.map(goal => (
                    <SelectItem key={goal.id} value={goal.id}>
                      {goal.category === 'Pessoal' ? '🏠' : '💼'} {goal.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Tasks List */}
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
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="Nenhuma tarefa encontrada"
              description={activeFiltersCount > 0 
                ? "Tente ajustar os filtros para ver mais tarefas." 
                : "Adicione sua primeira tarefa para começar a ganhar XP!"
              }
              action={
                activeFiltersCount > 0 ? (
                  <Button variant="outline" onClick={clearFilters}>
                    Limpar filtros
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      setEditingTask(null);
                      setShowForm(true);
                    }}
                    className="btn-hero"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Tarefa
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleCompleteTask}
                  onEdit={(t) => {
                    setEditingTask(t);
                    setShowForm(true);
                  }}
                  onDelete={(id) => setDeletingTaskId(id)}
                  showGoal={!goalFilter}
                  isDanoClass={isDanoClass}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Form Dialog */}
      <TaskFormDialog
        open={showForm}
        onOpenChange={setShowForm}
        onSubmit={handleSubmit}
        task={editingTask}
        goals={goals}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingTaskId} onOpenChange={() => setDeletingTaskId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita.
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

export default Tasks;

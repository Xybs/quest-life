import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Task, Goal } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();

  const fetchTasks = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        goal:goals(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      // Sanitize error logging - only log error code and generic message
      console.error('Error fetching tasks:', error.code || 'UNKNOWN_ERROR');
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as tarefas.',
        variant: 'destructive',
      });
    } else {
      setTasks(data as Task[]);
    }
    setLoading(false);
  }, [user, toast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (task: Partial<Task>) => {
    if (!user) return;

    const { error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title: task.title!,
        difficulty: task.difficulty || 'Fácil',
        xp_reward: task.xp_reward || 10,
        type: task.type || 'Única',
        goal_id: task.goal_id,
        due_date: task.due_date,
        attribute_category: task.attribute_category,
      });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível criar a tarefa.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Tarefa criada!',
      description: `"${task.title}" foi adicionada.`,
    });
    fetchTasks();
  };

  const updateTask = async (task: Partial<Task>) => {
    if (!task.id) return;

    const { error } = await supabase
      .from('tasks')
      .update({
        title: task.title,
        difficulty: task.difficulty,
        xp_reward: task.xp_reward,
        type: task.type,
        goal_id: task.goal_id,
        due_date: task.due_date,
        attribute_category: task.attribute_category,
      })
      .eq('id', task.id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar a tarefa.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Tarefa atualizada!',
    });
    fetchTasks();
  };

  const deleteTask = async (taskId: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir a tarefa.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Tarefa excluída.',
    });
    fetchTasks();
  };

  const completeTask = async (taskId: string): Promise<{ 
    leveledUp: boolean; 
    xpGained: number; 
    newLevel: number; 
    shardsGained: number;
  }> => {
    const { data, error } = await supabase.rpc('complete_task', { task_id: taskId });

    const result = data as { 
      success: boolean; 
      error?: string; 
      leveled_up?: boolean; 
      xp_gained?: number; 
      new_level?: number;
      shards_gained?: number;
    } | null;

    if (error || !result?.success) {
      toast({
        title: 'Erro',
        description: result?.error || 'Não foi possível completar a tarefa.',
        variant: 'destructive',
      });
      throw new Error(result?.error || error?.message);
    }

    await fetchTasks();
    await refreshProfile();

    return {
      leveledUp: result.leveled_up ?? false,
      xpGained: result.xp_gained ?? 0,
      newLevel: result.new_level ?? 1,
      shardsGained: result.shards_gained ?? 0,
    };
  };

  return {
    tasks,
    loading,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    refetch: fetchTasks,
  };
};

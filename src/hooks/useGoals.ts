import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Goal } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useGoals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchGoals = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      // Sanitize error logging - only log error code and generic message
      console.error('Error fetching goals:', error.code || 'UNKNOWN_ERROR');
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as metas.',
        variant: 'destructive',
      });
    } else {
      setGoals(data as Goal[]);
    }
    setLoading(false);
  }, [user, toast]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const createGoal = async (goal: Partial<Goal>) => {
    if (!user) return;

    const { error } = await supabase
      .from('goals')
      .insert({
        user_id: user.id,
        title: goal.title!,
        category: goal.category || 'Pessoal',
        description: goal.description,
      });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível criar a meta.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Meta criada!',
      description: `"${goal.title}" foi adicionada.`,
    });
    fetchGoals();
  };

  const updateGoal = async (goal: Partial<Goal>) => {
    if (!goal.id) return;

    const { error } = await supabase
      .from('goals')
      .update({
        title: goal.title,
        category: goal.category,
        description: goal.description,
        status: goal.status,
      })
      .eq('id', goal.id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar a meta.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Meta atualizada!',
    });
    fetchGoals();
  };

  const deleteGoal = async (goalId: string) => {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', goalId);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir a meta.',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Meta excluída.',
    });
    fetchGoals();
  };

  const toggleGoalStatus = async (goal: Goal) => {
    const newStatus = goal.status === 'Ativa' ? 'Concluída' : 'Ativa';
    await updateGoal({ id: goal.id, status: newStatus });
  };

  return {
    goals,
    loading,
    createGoal,
    updateGoal,
    deleteGoal,
    toggleGoalStatus,
    refetch: fetchGoals,
  };
};

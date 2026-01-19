import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Habit, HabitLog, HabitWithLog, HabitFrequency, AttributeCategory } from '@/types/database';

export function useHabits() {
  const { user, refreshProfile } = useAuth();
  const [habits, setHabits] = useState<HabitWithLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHabits = async () => {
    if (!user) return;
    
    try {
      // Fetch habits
      const { data: habitsData, error: habitsError } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (habitsError) throw habitsError;

      // Fetch today's logs
      const today = new Date().toISOString().split('T')[0];
      const { data: logsData, error: logsError } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('log_date', today);

      if (logsError) throw logsError;

      // Merge habits with their logs
      const habitsWithLogs: HabitWithLog[] = (habitsData || []).map((habit) => ({
        ...habit,
        frequency: habit.frequency as HabitFrequency,
        todayLog: logsData?.find((log) => log.habit_id === habit.id) || null,
      }));

      setHabits(habitsWithLogs);
    } catch (error: unknown) {
      // Sanitize error logging - only log error code
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error fetching habits:', errorCode);
      toast.error('Erro ao carregar hábitos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, [user]);

  const createHabit = async (data: {
    title: string;
    description?: string;
    frequency: HabitFrequency;
    target_count: number;
    xp_reward: number;
    attribute_category?: AttributeCategory | null;
  }) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('habits').insert({
        user_id: user.id,
        title: data.title,
        description: data.description || null,
        frequency: data.frequency,
        target_count: data.target_count,
        xp_reward: data.xp_reward,
        attribute_category: data.attribute_category,
      });

      if (error) throw error;

      toast.success('Hábito criado!');
      fetchHabits();
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error creating habit:', errorCode);
      toast.error('Erro ao criar hábito');
    }
  };

  const updateHabit = async (id: string, data: Partial<Habit>) => {
    try {
      const { error } = await supabase
        .from('habits')
        .update(data)
        .eq('id', id);

      if (error) throw error;

      toast.success('Hábito atualizado!');
      fetchHabits();
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error updating habit:', errorCode);
      toast.error('Erro ao atualizar hábito');
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Hábito excluído!');
      setHabits((prev) => prev.filter((h) => h.id !== id));
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error deleting habit:', errorCode);
      toast.error('Erro ao excluir hábito');
    }
  };

  const incrementHabit = async (habitId: string): Promise<{
    completed: boolean;
    xp_gained?: number;
    shards_gained?: number;
    leveled_up?: boolean;
  } | null> => {
    try {
      const { data, error } = await supabase.rpc('increment_habit', {
        p_habit_id: habitId,
      });

      if (error) throw error;

      const result = data as {
        success: boolean;
        error?: string;
        completed?: boolean;
        current_count?: number;
        target_count?: number;
        xp_gained?: number;
        shards_gained?: number;
        new_xp?: number;
        new_level?: number;
        new_shards?: number;
        leveled_up?: boolean;
      };

      if (!result.success) {
        toast.error(result.error || 'Erro ao registrar hábito');
        return null;
      }

      await fetchHabits();
      await refreshProfile();

      if (result.completed) {
        toast.success(`+${result.xp_gained} XP e +${result.shards_gained} Shards!`, {
          description: result.leveled_up ? '🎉 Você subiu de nível!' : 'Hábito completado!',
        });
      } else {
        toast.success(`${result.current_count}/${result.target_count}`, {
          description: 'Progresso registrado!',
        });
      }

      return {
        completed: result.completed || false,
        xp_gained: result.xp_gained,
        shards_gained: result.shards_gained,
        leveled_up: result.leveled_up,
      };
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error incrementing habit:', errorCode);
      toast.error('Erro ao registrar progresso');
      return null;
    }
  };

  return {
    habits,
    loading,
    createHabit,
    updateHabit,
    deleteHabit,
    incrementHabit,
    refetch: fetchHabits,
  };
}

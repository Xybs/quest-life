import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Base {
  id: string;
  user_id: string;
  name: string;
  level: number;
  created_at: string;
}

export interface BaseStructure {
  id: string;
  user_id: string;
  base_id: string;
  structure_key: string;
  level: number;
  is_active: boolean;
  updated_at: string;
}

export interface Attributes {
  user_id: string;
  strength: number;
  resilience: number;
  intellect: number;
  focus: number;
  vitality: number;
  updated_at: string;
}

export const STRUCTURE_INFO = {
  campfire: {
    name: 'Fogueira do Descanso',
    description: 'Aumenta a recuperação e fornece bônus de XP',
    levels: {
      1: { 
        name: 'Fogueira Fraca',
        description: 'Base habilitada',
        visualState: 'weak'
      },
      2: { 
        name: 'Fogueira Média',
        description: '+5% de ganho de XP',
        visualState: 'medium',
        bonus: '+5% XP'
      },
      3: { 
        name: 'Fogueira Forte',
        description: '+5% de ganho de XP e +1 Resistência por semana (streak ≥21)',
        visualState: 'strong',
        bonus: '+5% XP + Atributo'
      }
    },
    requirements: {
      2: { streak: 7 },
      3: { streak: 21 }
    }
  }
} as const;

export const ATTRIBUTE_INFO = {
  strength: {
    name: 'Força',
    icon: '💪',
    description: '+1 a cada semana com 3+ tarefas Difíceis concluídas'
  },
  resilience: {
    name: 'Resistência',
    icon: '🛡️',
    description: '+1 aos 7 dias e +1 aos 21 dias de streak'
  },
  intellect: {
    name: 'Intelecto',
    icon: '📚',
    description: '+1 a cada 5 dias com tarefas/hábitos de Intelecto'
  },
  focus: {
    name: 'Foco',
    icon: '🎯',
    description: '+1 por semana com 80%+ das tarefas concluídas (mín. 5)'
  },
  vitality: {
    name: 'Vitalidade',
    icon: '❤️',
    description: '+1 a cada 5 dias com tarefas/hábitos de Vitalidade'
  }
} as const;

export function useBase() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const baseQuery = useQuery({
    queryKey: ['base', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // First try to get existing base
      const { data, error } = await supabase
        .from('base')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      // If no base exists, initialize it
      if (!data) {
        const { error: initError } = await supabase.rpc('initialize_player_rpg', {
          p_user_id: user.id
        });
        
        if (initError) {
          console.error('Error initializing RPG:', initError);
          // Fallback: create base manually
          const { data: newBase, error: createError } = await supabase
            .from('base')
            .insert({ user_id: user.id })
            .select()
            .single();
          
          if (createError) throw createError;
          return newBase as Base;
        }
        
        // Fetch the newly created base
        const { data: newBase, error: fetchError } = await supabase
          .from('base')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (fetchError) throw fetchError;
        return newBase as Base;
      }

      return data as Base;
    },
    enabled: !!user?.id
  });

  const structuresQuery = useQuery({
    queryKey: ['base_structures', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('base_structures')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      return data as BaseStructure[];
    },
    enabled: !!user?.id
  });

  const attributesQuery = useQuery({
    queryKey: ['attributes', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('attributes')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      // If no attributes exist, initialize them
      if (!data) {
        const { error: initError } = await supabase.rpc('initialize_player_rpg', {
          p_user_id: user.id
        });
        
        if (initError) {
          // Fallback: create attributes manually
          const { data: newAttrs, error: createError } = await supabase
            .from('attributes')
            .insert({ user_id: user.id })
            .select()
            .single();
          
          if (createError) throw createError;
          return newAttrs as Attributes;
        }
        
        // Fetch the newly created attributes
        const { data: newAttrs, error: fetchError } = await supabase
          .from('attributes')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (fetchError) throw fetchError;
        return newAttrs as Attributes;
      }

      return data as Attributes;
    },
    enabled: !!user?.id
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['base', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['base_structures', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['attributes', user?.id] });
  };

  return {
    base: baseQuery.data,
    structures: structuresQuery.data ?? [],
    attributes: attributesQuery.data,
    isLoading: baseQuery.isLoading || structuresQuery.isLoading || attributesQuery.isLoading,
    error: baseQuery.error || structuresQuery.error || attributesQuery.error,
    refreshAll
  };
}

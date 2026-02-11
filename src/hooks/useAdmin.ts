import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface AdminResult {
  success: boolean;
  error?: string;
  [key: string]: unknown;
}

export function useAdmin() {
  const { isAdmin, user, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const executeAdminRpc = async <T extends AdminResult>(
    functionName: string,
    params: Record<string, unknown> = {}
  ): Promise<T | null> => {
    if (!isAdmin) {
      toast.error('Acesso negado: você não é administrador');
      return null;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.rpc(functionName, params);

      if (error) {
        console.error(`Admin RPC error (${functionName}):`, error.code);
        toast.error(`Erro: ${error.message}`);
        return null;
      }

      const result = data as T;
      if (!result.success) {
        toast.error(result.error || 'Operação falhou');
        return null;
      }

      return result;
    } catch (err) {
      console.error(`Admin RPC exception (${functionName}):`, err);
      toast.error('Erro inesperado');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['base'] });
    queryClient.invalidateQueries({ queryKey: ['base_structures'] });
    queryClient.invalidateQueries({ queryKey: ['attributes'] });
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['habits'] });
    queryClient.invalidateQueries({ queryKey: ['rewards'] });
    refreshProfile();
  };

  const setBaseLevel = async (level: number) => {
    const result = await executeAdminRpc('admin_set_base_level', { p_level: level });
    if (result?.success) {
      toast.success(`Nível da base alterado para ${level}`);
      queryClient.invalidateQueries({ queryKey: ['base', user?.id] });
    }
    return result;
  };

  const setCampfireLevel = async (level: number) => {
    const result = await executeAdminRpc('admin_set_campfire_level', { p_level: level });
    if (result?.success) {
      toast.success(`Nível da fogueira alterado para ${level}`);
      queryClient.invalidateQueries({ queryKey: ['base_structures', user?.id] });
    }
    return result;
  };

  const setCampfireActive = async (active: boolean) => {
    const result = await executeAdminRpc('admin_set_campfire_active', { p_active: active });
    if (result?.success) {
      toast.success(`Fogueira ${active ? 'ativada' : 'desativada'}`);
      queryClient.invalidateQueries({ queryKey: ['base_structures', user?.id] });
    }
    return result;
  };

  const setPlayerLevel = async (level: number) => {
    const result = await executeAdminRpc('admin_set_player_level', { p_level: level });
    if (result?.success) {
      toast.success(`Nível do jogador alterado para ${level}`);
      await refreshProfile();
    }
    return result;
  };

  const setXp = async (xp: number) => {
    const result = await executeAdminRpc('admin_set_xp', { p_xp: xp });
    if (result?.success) {
      toast.success(`XP alterado para ${xp}`);
      await refreshProfile();
    }
    return result;
  };

  const setShards = async (shards: number) => {
    const result = await executeAdminRpc('admin_set_shards', { p_shards: shards });
    if (result?.success) {
      toast.success(`Fragmentos alterados para ${shards}`);
      await refreshProfile();
    }
    return result;
  };

  const setHp = async (hp: number) => {
    const result = await executeAdminRpc('admin_set_hp', { p_hp: hp });
    if (result?.success) {
      toast.success(`HP alterado para ${hp}`);
      await refreshProfile();
    }
    return result;
  };

  const setStreak = async (currentStreak: number, longestStreak?: number) => {
    const params: Record<string, unknown> = { p_current_streak: currentStreak };
    if (longestStreak !== undefined) {
      params.p_longest_streak = longestStreak;
    }
    const result = await executeAdminRpc('admin_set_streak', params);
    if (result?.success) {
      toast.success(`Streak alterado para ${currentStreak}`);
      await refreshProfile();
      queryClient.invalidateQueries({ queryKey: ['base', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['base_structures', user?.id] });
    }
    return result;
  };

  const setShield = async (active: boolean) => {
    const result = await executeAdminRpc('admin_set_shield', { p_active: active });
    if (result?.success) {
      toast.success(`Escudo ${active ? 'ativado' : 'desativado'}`);
      await refreshProfile();
    }
    return result;
  };

  const setClass = async (characterClass: 'Curador' | 'Tank' | 'Dano') => {
    const result = await executeAdminRpc('admin_set_class', { p_class: characterClass });
    if (result?.success) {
      toast.success(`Classe alterada para ${characterClass}`);
      await refreshProfile();
    }
    return result;
  };

  const setAttributes = async (attributes: {
    strength?: number;
    resilience?: number;
    intellect?: number;
    focus?: number;
    vitality?: number;
  }) => {
    const result = await executeAdminRpc('admin_set_attributes', {
      p_strength: attributes.strength,
      p_resilience: attributes.resilience,
      p_intellect: attributes.intellect,
      p_focus: attributes.focus,
      p_vitality: attributes.vitality,
    });
    if (result?.success) {
      toast.success('Atributos alterados');
      queryClient.invalidateQueries({ queryKey: ['attributes', user?.id] });
    }
    return result;
  };

  const resetProgress = async () => {
    const result = await executeAdminRpc('admin_reset_progress');
    if (result?.success) {
      toast.success('Todo o progresso foi resetado');
      invalidateAll();
    }
    return result;
  };

  return {
    isAdmin,
    loading,
    // Base & Structures
    setBaseLevel,
    setCampfireLevel,
    setCampfireActive,
    // Player Stats
    setPlayerLevel,
    setXp,
    setShards,
    setHp,
    setStreak,
    setShield,
    setClass,
    // Attributes
    setAttributes,
    // Nuclear
    resetProgress,
    // Utility
    invalidateAll,
  };
}

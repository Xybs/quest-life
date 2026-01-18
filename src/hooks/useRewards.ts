import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Reward, RewardWithClaims } from '@/types/database';

export function useRewards() {
  const { user, refreshProfile } = useAuth();
  const [rewards, setRewards] = useState<RewardWithClaims[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRewards = async () => {
    if (!user) return;
    
    try {
      // Fetch rewards
      const { data: rewardsData, error: rewardsError } = await supabase
        .from('rewards')
        .select('*')
        .eq('user_id', user.id)
        .order('shard_cost', { ascending: true });

      if (rewardsError) throw rewardsError;

      // Fetch claim counts
      const { data: claimsData, error: claimsError } = await supabase
        .from('reward_claims')
        .select('reward_id')
        .eq('user_id', user.id);

      if (claimsError) throw claimsError;

      // Count claims per reward
      const claimCounts: Record<string, number> = {};
      claimsData?.forEach((claim) => {
        claimCounts[claim.reward_id] = (claimCounts[claim.reward_id] || 0) + 1;
      });

      // Merge rewards with claim counts
      const rewardsWithClaims: RewardWithClaims[] = (rewardsData || []).map((reward) => ({
        ...reward,
        claims_count: claimCounts[reward.id] || 0,
      }));

      setRewards(rewardsWithClaims);
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error fetching rewards:', errorCode);
      toast.error('Erro ao carregar recompensas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, [user]);

  const createReward = async (data: {
    title: string;
    description?: string;
    shard_cost: number;
  }) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('rewards').insert({
        user_id: user.id,
        title: data.title,
        description: data.description || null,
        shard_cost: data.shard_cost,
      });

      if (error) throw error;

      toast.success('Recompensa criada!');
      fetchRewards();
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error creating reward:', errorCode);
      toast.error('Erro ao criar recompensa');
    }
  };

  const updateReward = async (id: string, data: Partial<Reward>) => {
    try {
      const { error } = await supabase
        .from('rewards')
        .update(data)
        .eq('id', id);

      if (error) throw error;

      toast.success('Recompensa atualizada!');
      fetchRewards();
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error updating reward:', errorCode);
      toast.error('Erro ao atualizar recompensa');
    }
  };

  const deleteReward = async (id: string) => {
    try {
      const { error } = await supabase
        .from('rewards')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Recompensa excluída!');
      setRewards((prev) => prev.filter((r) => r.id !== id));
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error deleting reward:', errorCode);
      toast.error('Erro ao excluir recompensa');
    }
  };

  const claimReward = async (rewardId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('claim_reward', {
        p_reward_id: rewardId,
      });

      if (error) throw error;

      const result = data as {
        success: boolean;
        error?: string;
        shards_spent?: number;
        new_shards?: number;
      };

      if (!result.success) {
        toast.error(result.error || 'Erro ao resgatar recompensa');
        return false;
      }

      await fetchRewards();
      await refreshProfile();

      toast.success('Recompensa resgatada! 🎁', {
        description: `Você gastou ${result.shards_spent} Shards`,
      });

      return true;
    } catch (error: unknown) {
      const errorCode = (error as { code?: string })?.code || 'UNKNOWN_ERROR';
      console.error('Error claiming reward:', errorCode);
      toast.error('Erro ao resgatar recompensa');
      return false;
    }
  };

  return {
    rewards,
    loading,
    createReward,
    updateReward,
    deleteReward,
    claimReward,
    refetch: fetchRewards,
  };
}

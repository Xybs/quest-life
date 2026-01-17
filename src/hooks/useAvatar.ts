import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

const DEFAULT_AVATAR: Omit<Avatar, 'user_id' | 'created_at' | 'updated_at'> = {
  body: 'default',
  outfit: 'default',
  accessory: 'none',
  background: 'default',
};

export const useAvatar = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAvatar = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('avatar')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching avatar:', error);
        return;
      }
      
      setAvatar(data as Avatar | null);
    } catch (error) {
      console.error('Error fetching avatar:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAvatar();
  }, [fetchAvatar]);

  const updateAvatar = async (updates: Partial<Omit<Avatar, 'user_id' | 'created_at' | 'updated_at'>>) => {
    if (!user) return;

    try {
      if (avatar) {
        // Update existing avatar
        const { error } = await supabase
          .from('avatar')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Create new avatar
        const { error } = await supabase
          .from('avatar')
          .insert({
            user_id: user.id,
            ...DEFAULT_AVATAR,
            ...updates,
          });

        if (error) throw error;
      }

      await fetchAvatar();
      toast({
        title: '✨ Avatar atualizado!',
        description: 'Suas alterações foram salvas.',
      });
    } catch (error) {
      console.error('Error updating avatar:', error);
      toast({
        title: 'Erro ao atualizar avatar',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  return {
    avatar: avatar || { ...DEFAULT_AVATAR, user_id: user?.id || '', created_at: '', updated_at: '' } as Avatar,
    loading,
    updateAvatar,
    refetch: fetchAvatar,
  };
};

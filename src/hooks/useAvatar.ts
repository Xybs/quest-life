import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, CharacterClass, AvatarGender } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

const DEFAULT_AVATAR: Omit<Avatar, 'user_id' | 'created_at' | 'updated_at'> = {
  // Legacy fields
  body_color: '#c68642',
  shirt_color: '#3b82f6',
  pants_color: '#1f2937',
  shorts: false,
  shoes_color: '#111827',
  background_color: '#0ea5e9',
  weapon_id: null,
  // New FF1-style fields
  gender: 'Masculino',
  base_id: 'base_m_01',
  hair_id: 'hair_m_01',
  top_id: 'top_01',
  bottom_id: 'pants_01',
  boots_id: 'boots_01',
  palette_skin: 'skin_01',
  palette_top: 'top_pal_01',
  palette_bottom: 'bottom_pal_01',
  palette_boots: 'boots_pal_01',
};

export const useAvatar = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchAvatar = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('avatar')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching avatar:', error);
        setLoading(false);
        return;
      }
      
      if (!data) {
        // Create default avatar if it doesn't exist
        const { data: newAvatar, error: createError } = await supabase
          .from('avatar')
          .insert({
            user_id: user.id,
            ...DEFAULT_AVATAR,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating avatar:', createError);
        } else {
          setAvatar(newAvatar as Avatar);
        }
      } else {
        setAvatar(data as Avatar);
      }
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
    if (!user) return false;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('avatar')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      if (error) throw error;

      await fetchAvatar();
      toast({
        title: '✨ Avatar atualizado!',
        description: 'Suas alterações foram salvas.',
      });
      return true;
    } catch (error) {
      console.error('Error updating avatar:', error);
      toast({
        title: 'Erro ao atualizar avatar',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateClass = async (characterClass: CharacterClass) => {
    if (!user) return false;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ class: characterClass })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      toast({
        title: '⚔️ Classe atualizada!',
        description: `Você agora é um ${characterClass}!`,
      });
      return true;
    } catch (error) {
      console.error('Error updating class:', error);
      toast({
        title: 'Erro ao atualizar classe',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    avatar: avatar || { 
      ...DEFAULT_AVATAR, 
      user_id: user?.id || '', 
      created_at: '', 
      updated_at: '' 
    } as Avatar,
    characterClass: (profile?.class as CharacterClass) || 'Dano',
    loading,
    saving,
    updateAvatar,
    updateClass,
    refetch: fetchAvatar,
  };
};

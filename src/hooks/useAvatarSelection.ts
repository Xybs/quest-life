import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Head {
  id: string;
  name: string;
  image_url: string;
}

export interface Body {
  id: string;
  name: string;
  image_url: string;
}

export interface UserAvatarSelection {
  selected_head_id: string | null;
  selected_body_id: string | null;
}

export function useAvatarSelection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all available heads
  const { data: heads = [], isLoading: headsLoading } = useQuery({
    queryKey: ['avatar-heads'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('heads')
        .select('id, name, image_url')
        .order('name');
      
      if (error) throw error;
      return data as Head[];
    },
  });

  // Fetch all available bodies
  const { data: bodies = [], isLoading: bodiesLoading } = useQuery({
    queryKey: ['avatar-bodies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bodies')
        .select('id, name, image_url')
        .order('name');
      
      if (error) throw error;
      return data as Body[];
    },
  });

  // Fetch user's current selection
  const { data: currentSelection, isLoading: selectionLoading } = useQuery({
    queryKey: ['avatar-selection', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('selected_head_id, selected_body_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data as UserAvatarSelection | null;
    },
    enabled: !!user?.id,
  });

  // Save avatar selection
  const saveSelection = useMutation({
    mutationFn: async ({ headId, bodyId }: { headId: string; bodyId: string }) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('profiles')
        .update({
          selected_head_id: headId,
          selected_body_id: bodyId,
        })
        .eq('id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['avatar-selection'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Avatar salvo com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao salvar avatar: ' + error.message);
    },
  });

  return {
    heads,
    bodies,
    currentSelection,
    isLoading: headsLoading || bodiesLoading || selectionLoading,
    saveSelection,
  };
}

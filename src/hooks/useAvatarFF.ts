import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export type Gender = 'Masculino' | 'Feminino';

export interface AvatarData {
  user_id: string;
  gender: Gender;
  base_id: string;
  hair_id: string;
  hair_color: string;
  top_id: string;
  bottom_id: string;
  boots_id: string;
  weapon_id: string | null;
  accessory_id: string | null;
  palette_skin: string;
  palette_top: string;
  palette_bottom: string;
  palette_boots: string;
  background_color: string;
  shorts: boolean;
}

// Base character options by gender with level requirements
export interface BaseOption {
  id: string;
  name: string;
  requiredLevel?: number;
}

export const BASE_OPTIONS: Record<Gender, BaseOption[]> = {
  Masculino: [
    { id: 'base_m_01', name: 'Guerreiro' },
    { id: 'base_m_02', name: 'Assassino' },
    { id: 'base_m_03', name: 'Mago' },
    { id: 'base_m_01_lv5', name: 'Guerreiro+', requiredLevel: 5 },
    { id: 'base_m_02_lv5', name: 'Assassino+', requiredLevel: 5 },
    { id: 'base_m_03_lv5', name: 'Mago+', requiredLevel: 5 },
    { id: 'base_m_01_lv10', name: 'Guerreiro++', requiredLevel: 10 },
    { id: 'base_m_02_lv10', name: 'Assassino++', requiredLevel: 10 },
    { id: 'base_m_03_lv10', name: 'Mago++', requiredLevel: 10 },
  ],
  Feminino: [
    { id: 'base_f_01', name: 'Guerreira' },
    { id: 'base_f_02', name: 'Assassina' },
    { id: 'base_f_03', name: 'Maga' },
    { id: 'base_f_01_lv5', name: 'Guerreira+', requiredLevel: 5 },
    { id: 'base_f_02_lv5', name: 'Assassina+', requiredLevel: 5 },
    { id: 'base_f_03_lv5', name: 'Maga+', requiredLevel: 5 },
    { id: 'base_f_01_lv10', name: 'Guerreira++', requiredLevel: 10 },
    { id: 'base_f_02_lv10', name: 'Assassina++', requiredLevel: 10 },
    { id: 'base_f_03_lv10', name: 'Maga++', requiredLevel: 10 },
  ],
};

// Hair options by gender
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto' },
    { id: 'hair_m_02', name: 'Espetado' },
    { id: 'hair_m_03', name: 'Longo' },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Longo' },
    { id: 'hair_f_02', name: 'Curto' },
    { id: 'hair_f_03', name: 'Rabo de Cavalo' },
  ],
};

// Hair color palettes
export const HAIR_PALETTES = [
  { id: 'hair_pal_01', name: 'Castanho', color: '#5c3d2e' },
  { id: 'hair_pal_02', name: 'Preto', color: '#1a1a1a' },
  { id: 'hair_pal_03', name: 'Loiro', color: '#d4a574' },
  { id: 'hair_pal_04', name: 'Ruivo', color: '#b54a2b' },
  { id: 'hair_pal_05', name: 'Cinza', color: '#6b7280' },
];

// Skin tone palettes
export const SKIN_PALETTES = [
  { id: 'skin_01', name: 'Clara', color: '#fad5b5' },
  { id: 'skin_02', name: 'Média', color: '#d4a574' },
  { id: 'skin_03', name: 'Escura', color: '#8b5a2b' },
  { id: 'skin_04', name: 'Morena', color: '#c68642' },
];

// Top clothing options
export const TOP_OPTIONS = [
  { id: 'top_01', name: 'Camisa Básica' },
  { id: 'top_02', name: 'Túnica' },
  { id: 'top_03', name: 'Colete' },
];

// Top color palettes
export const TOP_PALETTES = [
  { id: 'top_pal_01', name: 'Azul', color: '#3b82f6' },
  { id: 'top_pal_02', name: 'Vermelho', color: '#ef4444' },
  { id: 'top_pal_03', name: 'Verde', color: '#22c55e' },
  { id: 'top_pal_04', name: 'Roxo', color: '#a855f7' },
  { id: 'top_pal_05', name: 'Branco', color: '#f8fafc' },
];

// Bottom clothing options
export const BOTTOM_OPTIONS = [
  { id: 'pants_01', name: 'Calça' },
  { id: 'shorts_01', name: 'Shorts' },
];

// Bottom color palettes
export const BOTTOM_PALETTES = [
  { id: 'bottom_pal_01', name: 'Azul Escuro', color: '#1e3a5f' },
  { id: 'bottom_pal_02', name: 'Marrom', color: '#78350f' },
  { id: 'bottom_pal_03', name: 'Preto', color: '#1f2937' },
  { id: 'bottom_pal_04', name: 'Bege', color: '#d4a574' },
];

// Boots options
export const BOOTS_OPTIONS = [
  { id: 'boots_01', name: 'Botas Simples' },
  { id: 'boots_02', name: 'Botas de Couro' },
  { id: 'boots_03', name: 'Sandálias' },
];

// Boots color palettes
export const BOOTS_PALETTES = [
  { id: 'boots_pal_01', name: 'Marrom', color: '#78350f' },
  { id: 'boots_pal_02', name: 'Preto', color: '#111827' },
  { id: 'boots_pal_03', name: 'Bege', color: '#d4a574' },
];

// Background colors
export const BACKGROUND_COLORS = [
  { id: 'bg_01', name: 'Céu', color: '#0ea5e9' },
  { id: 'bg_02', name: 'Floresta', color: '#166534' },
  { id: 'bg_03', name: 'Deserto', color: '#d97706' },
  { id: 'bg_04', name: 'Noite', color: '#1e1b4b' },
  { id: 'bg_05', name: 'Roxo', color: '#7c3aed' },
  { id: 'bg_06', name: 'Rosa', color: '#db2777' },
];

const DEFAULT_AVATAR: Omit<AvatarData, 'user_id'> = {
  gender: 'Masculino',
  base_id: 'base_m_01',
  hair_id: 'hair_m_01',
  hair_color: 'hair_pal_01',
  top_id: 'top_01',
  bottom_id: 'pants_01',
  boots_id: 'boots_01',
  weapon_id: null,
  accessory_id: null,
  palette_skin: 'skin_02',
  palette_top: 'top_pal_01',
  palette_bottom: 'bottom_pal_01',
  palette_boots: 'boots_pal_01',
  background_color: '#0ea5e9',
  shorts: false,
};

export function useAvatarFF() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user's avatar
  const { data: avatar, isLoading } = useQuery({
    queryKey: ['avatar-ff', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('avatar')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      // If no avatar exists, create one with defaults
      if (!data) {
        const newAvatar = { ...DEFAULT_AVATAR, user_id: user.id };
        const { data: created, error: createError } = await supabase
          .from('avatar')
          .insert(newAvatar)
          .select()
          .single();

        if (createError) throw createError;
        return created as AvatarData;
      }

      return data as AvatarData;
    },
    enabled: !!user?.id,
  });

  // Save avatar changes
  const saveAvatar = useMutation({
    mutationFn: async (updates: Partial<AvatarData>) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('avatar')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['avatar-ff'] });
      toast.success('Avatar atualizado!');
    },
    onError: (error) => {
      toast.error('Erro ao salvar avatar: ' + error.message);
    },
  });

  // Helper to switch gender and update base/hair to matching defaults
  const switchGender = (newGender: Gender) => {
    const genderPrefix = newGender === 'Masculino' ? 'm' : 'f';
    return {
      gender: newGender,
      base_id: `base_${genderPrefix}_01`,
      hair_id: `hair_${genderPrefix}_01`,
    };
  };

  return {
    avatar: avatar ?? DEFAULT_AVATAR,
    isLoading,
    saveAvatar,
    switchGender,
    BASE_OPTIONS,
    HAIR_OPTIONS,
    HAIR_PALETTES,
    SKIN_PALETTES,
    TOP_OPTIONS,
    TOP_PALETTES,
    BOTTOM_OPTIONS,
    BOTTOM_PALETTES,
    BOOTS_OPTIONS,
    BOOTS_PALETTES,
    BACKGROUND_COLORS,
  };
}

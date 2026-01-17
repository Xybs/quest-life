import React from 'react';
import { useAvatar } from '@/hooks/useAvatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import PixelAvatarLayered from '@/components/PixelAvatarLayered';
import { CHARACTER_CLASSES } from '@/types/database';
import { useNavigate } from 'react-router-dom';

interface AvatarCustomizerProps {
  compact?: boolean;
}

const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({ compact = false }) => {
  const { avatar, characterClass, loading } = useAvatar();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="glass-card p-6">
        <Skeleton className="h-6 w-32 mb-4" />
        <div className="flex gap-6">
          <Skeleton className="w-32 h-44 rounded-xl" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-4">
        <PixelAvatarLayered
          gender={avatar.gender || 'Masculino'}
          baseId={avatar.base_id || 'base_m_01'}
          hairId={avatar.hair_id || 'hair_m_01'}
          topId={avatar.top_id || 'top_01'}
          bottomId={avatar.bottom_id || 'pants_01'}
          bootsId={avatar.boots_id || 'boots_01'}
          paletteSkin={avatar.palette_skin || 'skin_01'}
          paletteTop={avatar.palette_top || 'top_pal_01'}
          paletteBottom={avatar.palette_bottom || 'bottom_pal_01'}
          paletteBoots={avatar.palette_boots || 'boots_pal_01'}
          backgroundColor={avatar.background_color}
          size="sm"
        />
        <div className="text-sm text-muted-foreground">
          <p>Personalize seu avatar</p>
          <Button variant="link" className="px-0 h-auto" onClick={() => navigate('/personagem')}>
            Editar →
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        🎭 Seu Avatar
      </h3>
      
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <PixelAvatarLayered
          gender={avatar.gender || 'Masculino'}
          baseId={avatar.base_id || 'base_m_01'}
          hairId={avatar.hair_id || 'hair_m_01'}
          topId={avatar.top_id || 'top_01'}
          bottomId={avatar.bottom_id || 'pants_01'}
          bootsId={avatar.boots_id || 'boots_01'}
          paletteSkin={avatar.palette_skin || 'skin_01'}
          paletteTop={avatar.palette_top || 'top_pal_01'}
          paletteBottom={avatar.palette_bottom || 'bottom_pal_01'}
          paletteBoots={avatar.palette_boots || 'boots_pal_01'}
          backgroundColor={avatar.background_color}
          size="lg"
        />
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <span className="text-2xl">{CHARACTER_CLASSES[characterClass].emoji}</span>
            <span className="text-lg font-medium">{CHARACTER_CLASSES[characterClass].name}</span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            {CHARACTER_CLASSES[characterClass].description}
          </p>
          <Button onClick={() => navigate('/personagem')} variant="outline">
            Personalizar Avatar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AvatarCustomizer;

import React from 'react';
import { cn } from '@/lib/utils';

// Sprite sheet configuration based on the uploaded image
// Image layout:
// Row 1 (y=0): 6 male hair styles
// Row 2 (y~=140): 5 female hair styles  
// Row 3 (y~=280): 2 body bases (male, female) + 4 complete outfits

const SPRITE_SHEET = '/avatars/spritesheet.png';

// Each sprite is approximately 100x120 pixels based on the image
const SPRITE_WIDTH = 100;
const SPRITE_HEIGHT = 120;
const HAIR_HEIGHT = 80;

// Hair options with positions in sprite sheet
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto', x: 70, y: 20, width: 70, height: 70 },
    { id: 'hair_m_02', name: 'Médio', x: 170, y: 20, width: 70, height: 70 },
    { id: 'hair_m_03', name: 'Azul', x: 280, y: 20, width: 70, height: 70 },
    { id: 'hair_m_04', name: 'Preto', x: 390, y: 20, width: 70, height: 70 },
    { id: 'hair_m_05', name: 'Castanho', x: 500, y: 20, width: 70, height: 70 },
    { id: 'hair_m_06', name: 'Ondulado', x: 610, y: 20, width: 70, height: 70 },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Ruivo', x: 70, y: 140, width: 70, height: 70 },
    { id: 'hair_f_02', name: 'Curto', x: 170, y: 140, width: 70, height: 70 },
    { id: 'hair_f_03', name: 'Loiro', x: 280, y: 140, width: 70, height: 70 },
    { id: 'hair_f_04', name: 'Castanho', x: 390, y: 140, width: 70, height: 70 },
    { id: 'hair_f_05', name: 'Preto', x: 500, y: 140, width: 70, height: 70 },
  ],
};

// Body bases (male and female nude bases)
export const BODY_OPTIONS = {
  Masculino: { id: 'base_m_01', x: 70, y: 280, width: 80, height: 160 },
  Feminino: { id: 'base_f_01', x: 165, y: 280, width: 80, height: 160 },
};

// Complete outfit sprites (includes body)
export const OUTFIT_OPTIONS: Record<string, { name: string; x: number; y: number; width: number; height: number }> = {
  outfit_01: { name: 'Guerreiro Azul', x: 330, y: 280, width: 100, height: 160 },
  outfit_02: { name: 'Mago Real', x: 445, y: 280, width: 100, height: 160 },
  outfit_03: { name: 'Ranger Couro', x: 555, y: 280, width: 100, height: 160 },
  outfit_04: { name: 'Mago Branco', x: 665, y: 280, width: 100, height: 160 },
};

export const BACKGROUND_COLORS = [
  { id: 'bg_sky', color: '#0ea5e9', name: 'Céu' },
  { id: 'bg_forest', color: '#166534', name: 'Floresta' },
  { id: 'bg_sunset', color: '#f97316', name: 'Pôr do Sol' },
  { id: 'bg_night', color: '#1e1b4b', name: 'Noite' },
  { id: 'bg_desert', color: '#d97706', name: 'Deserto' },
  { id: 'bg_castle', color: '#6b7280', name: 'Castelo' },
  { id: 'bg_purple', color: '#7c3aed', name: 'Místico' },
  { id: 'bg_pink', color: '#ec4899', name: 'Rosa' },
];

// Skin palette placeholders (for compatibility - not used with sprite sheet)
export const SKIN_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  skin_01: { name: 'Clara', colors: { base: '#f5d0a9', shadow: '#d4a574', highlight: '#fff0e0' } },
  skin_02: { name: 'Média', colors: { base: '#c68642', shadow: '#8b5a2b', highlight: '#e0a060' } },
  skin_03: { name: 'Morena', colors: { base: '#8d5524', shadow: '#5c3a1a', highlight: '#a86830' } },
  skin_04: { name: 'Escura', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
};

// Hair colors (for compatibility)
export const HAIR_COLORS: Record<string, { name: string; base: string; shadow: string; highlight: string }> = {
  brown: { name: 'Castanho', base: '#5c4033', shadow: '#3d2a22', highlight: '#7a5544' },
  dark_brown: { name: 'Castanho Escuro', base: '#3d2a22', shadow: '#2a1a15', highlight: '#5c4033' },
  black: { name: 'Preto', base: '#1a1a2e', shadow: '#0f0f1a', highlight: '#2d2d45' },
  blue: { name: 'Azul', base: '#3b7dd8', shadow: '#2456a5', highlight: '#5a9ef0' },
  red: { name: 'Ruivo', base: '#c83232', shadow: '#8b2222', highlight: '#e54545' },
  blonde: { name: 'Loiro', base: '#d4a52a', shadow: '#a67c1a', highlight: '#f0c040' },
};

interface PixelAvatarLayeredProps {
  gender: 'Masculino' | 'Feminino';
  baseId: string;
  hairId: string;
  topId: string;
  bottomId: string;
  bootsId: string;
  paletteSkin: string;
  paletteTop: string;
  paletteBottom: string;
  paletteBoots: string;
  hairColor?: string;
  backgroundColor: string;
  weaponId?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PixelAvatarLayered: React.FC<PixelAvatarLayeredProps> = ({
  gender,
  hairId,
  topId,
  backgroundColor,
  size = 'lg',
  className,
}) => {
  const sizeConfig = {
    sm: { scale: 0.5, container: 'w-16 h-24' },
    md: { scale: 0.75, container: 'w-24 h-32' },
    lg: { scale: 1, container: 'w-32 h-44' },
    xl: { scale: 1.5, container: 'w-48 h-64' },
  };

  const config = sizeConfig[size];

  // Get the hair sprite for current selection
  const hairOptions = HAIR_OPTIONS[gender];
  const selectedHair = hairOptions.find(h => h.id === hairId) || hairOptions[0];

  // Get the outfit sprite
  const selectedOutfit = OUTFIT_OPTIONS[topId] || OUTFIT_OPTIONS.outfit_01;

  // Calculate scaled dimensions
  const outfitWidth = selectedOutfit.width * config.scale;
  const outfitHeight = selectedOutfit.height * config.scale;
  const hairWidth = selectedHair.width * config.scale;
  const hairHeight = selectedHair.height * config.scale;

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-xl overflow-hidden',
        config.container,
        className
      )}
      style={{ backgroundColor }}
    >
      <div 
        className="relative" 
        style={{ 
          width: outfitWidth, 
          height: outfitHeight,
        }}
      >
        {/* Body/Outfit layer */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: outfitWidth,
            height: outfitHeight,
            backgroundImage: `url(${SPRITE_SHEET})`,
            backgroundPosition: `-${selectedOutfit.x * config.scale}px -${selectedOutfit.y * config.scale}px`,
            backgroundSize: `${800 * config.scale}px auto`,
            imageRendering: 'pixelated',
          }}
        />
        
        {/* Hair layer - positioned on top of head */}
        <div
          style={{
            position: 'absolute',
            top: -hairHeight * 0.15,
            left: '50%',
            transform: 'translateX(-50%)',
            width: hairWidth,
            height: hairHeight,
            backgroundImage: `url(${SPRITE_SHEET})`,
            backgroundPosition: `-${selectedHair.x * config.scale}px -${selectedHair.y * config.scale}px`,
            backgroundSize: `${800 * config.scale}px auto`,
            imageRendering: 'pixelated',
          }}
        />
      </div>
    </div>
  );
};

export default PixelAvatarLayered;

import React from 'react';
import { cn } from '@/lib/utils';

// Sprite sheet: /avatars/spritesheet.png
// Image dimensions: approximately 800x500
// Layout:
// Row 1 (6 male hairs): starts around y=30, each ~85px wide, ~85px tall
// Row 2 (5 female hairs): starts around y=130, each ~85px wide, ~85px tall  
// Row 3 (2 bases + 4 outfits): starts around y=260

const SPRITE_SHEET = '/avatars/spritesheet.png';

// Measured positions from sprite sheet
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto', x: 50, y: 28, w: 75, h: 75 },
    { id: 'hair_m_02', name: 'Médio', x: 150, y: 28, w: 75, h: 75 },
    { id: 'hair_m_03', name: 'Azul', x: 262, y: 28, w: 75, h: 75 },
    { id: 'hair_m_04', name: 'Preto', x: 372, y: 28, w: 75, h: 75 },
    { id: 'hair_m_05', name: 'Castanho', x: 480, y: 28, w: 75, h: 75 },
    { id: 'hair_m_06', name: 'Ondulado', x: 590, y: 28, w: 75, h: 75 },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Ruivo', x: 50, y: 130, w: 80, h: 85 },
    { id: 'hair_f_02', name: 'Curto', x: 150, y: 130, w: 75, h: 85 },
    { id: 'hair_f_03', name: 'Loiro', x: 262, y: 130, w: 85, h: 85 },
    { id: 'hair_f_04', name: 'Castanho', x: 372, y: 130, w: 75, h: 85 },
    { id: 'hair_f_05', name: 'Preto', x: 480, y: 130, w: 75, h: 85 },
  ],
};

// Body bases (nude bodies without clothes - for future use with skin tones)
export const BODY_OPTIONS = {
  Masculino: { id: 'base_m_01', x: 50, y: 260, w: 60, h: 140 },
  Feminino: { id: 'base_f_01', x: 145, y: 260, w: 60, h: 140 },
};

// Complete outfit sprites (body + clothes, no head)
export const OUTFIT_OPTIONS: Record<string, { name: string; x: number; y: number; w: number; h: number }> = {
  outfit_01: { name: 'Guerreiro Azul', x: 305, y: 260, w: 70, h: 145 },
  outfit_02: { name: 'Mago Real', x: 420, y: 260, w: 70, h: 145 },
  outfit_03: { name: 'Ranger Couro', x: 530, y: 260, w: 70, h: 145 },
  outfit_04: { name: 'Mago Branco', x: 640, y: 260, w: 80, h: 145 },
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

// For compatibility
export const SKIN_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  skin_01: { name: 'Clara', colors: { base: '#f5d0a9', shadow: '#d4a574', highlight: '#fff0e0' } },
  skin_02: { name: 'Média', colors: { base: '#c68642', shadow: '#8b5a2b', highlight: '#e0a060' } },
  skin_03: { name: 'Morena', colors: { base: '#8d5524', shadow: '#5c3a1a', highlight: '#a86830' } },
  skin_04: { name: 'Escura', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
};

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
    sm: { scale: 0.6, containerW: 64, containerH: 96 },
    md: { scale: 0.9, containerW: 96, containerH: 128 },
    lg: { scale: 1.2, containerW: 128, containerH: 176 },
    xl: { scale: 1.8, containerW: 192, containerH: 256 },
  };

  const config = sizeConfig[size];
  const scale = config.scale;

  // Get the hair sprite for current selection
  const hairOptions = HAIR_OPTIONS[gender];
  const selectedHair = hairOptions.find(h => h.id === hairId) || hairOptions[0];

  // Get the outfit sprite
  const selectedOutfit = OUTFIT_OPTIONS[topId] || OUTFIT_OPTIONS.outfit_01;

  return (
    <div
      className={cn(
        'relative flex items-end justify-center rounded-xl overflow-hidden',
        className
      )}
      style={{ 
        backgroundColor,
        width: config.containerW,
        height: config.containerH,
      }}
    >
      {/* Container for layered sprites */}
      <div 
        className="relative"
        style={{
          width: selectedOutfit.w * scale,
          height: (selectedOutfit.h + 30) * scale, // Extra space for hair overlap
          marginBottom: 8,
        }}
      >
        {/* Outfit/Body layer */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            width: selectedOutfit.w,
            height: selectedOutfit.h,
            overflow: 'hidden',
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: 'bottom center',
          }}
        >
          <img
            src={SPRITE_SHEET}
            alt="Sprite sheet"
            draggable={false}
            style={{
              position: 'absolute',
              left: -selectedOutfit.x,
              top: -selectedOutfit.y,
              imageRendering: 'pixelated',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Hair layer - positioned on top of body */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            width: selectedHair.w,
            height: selectedHair.h,
            overflow: 'hidden',
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: 'top center',
          }}
        >
          <img
            src={SPRITE_SHEET}
            alt="Sprite sheet"
            draggable={false}
            style={{
              position: 'absolute',
              left: -selectedHair.x,
              top: -selectedHair.y,
              imageRendering: 'pixelated',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default PixelAvatarLayered;

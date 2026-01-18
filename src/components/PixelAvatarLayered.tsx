import React from 'react';
import { cn } from '@/lib/utils';

// Individual head/hair images
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Castanho Curto', src: '/avatars/heads/male_01.png' },
    { id: 'hair_m_02', name: 'Castanho Espetado', src: '/avatars/heads/male_02.png' },
    { id: 'hair_m_03', name: 'Preto', src: '/avatars/heads/male_03.png' },
    { id: 'hair_m_04', name: 'Castanho Ondulado', src: '/avatars/heads/male_04.png' },
    { id: 'hair_m_05', name: 'Azul', src: '/avatars/heads/male_05.png' },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Ruivo Longo', src: '/avatars/heads/female_01.png' },
    { id: 'hair_f_02', name: 'Loiro Rabo', src: '/avatars/heads/female_02.png' },
    { id: 'hair_f_03', name: 'Castanho', src: '/avatars/heads/female_03.png' },
    { id: 'hair_f_04', name: 'Prateado', src: '/avatars/heads/female_04.png' },
    { id: 'hair_f_05', name: 'Roxo', src: '/avatars/heads/female_05.png' },
  ],
};

// Body bases (nude bodies without clothes)
export const BODY_OPTIONS = {
  Masculino: { id: 'base_m_01', src: '/avatars/bodies/male_base.png' },
  Feminino: { id: 'base_f_01', src: '/avatars/bodies/female_base.png' },
};

// Complete outfit sprites - using individual images per gender
export const OUTFIT_OPTIONS = {
  Masculino: [
    { id: 'outfit_m_01', name: 'Guerreiro Azul', src: null, spritesheet: { x: 305, y: 260, w: 70, h: 145 } },
    { id: 'outfit_m_02', name: 'Mago Real', src: null, spritesheet: { x: 420, y: 260, w: 70, h: 145 } },
    { id: 'outfit_m_03', name: 'Ranger Couro', src: null, spritesheet: { x: 530, y: 260, w: 70, h: 145 } },
    { id: 'outfit_m_04', name: 'Mago Branco', src: null, spritesheet: { x: 640, y: 260, w: 80, h: 145 } },
  ],
  Feminino: [
    { id: 'outfit_f_01', name: 'Aventureira', src: '/avatars/outfits/female_outfit_01.png' },
    { id: 'outfit_f_02', name: 'Ladina', src: '/avatars/outfits/female_outfit_02.png' },
    { id: 'outfit_f_03', name: 'Maga', src: '/avatars/outfits/female_outfit_03.png' },
  ],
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

  // Get the outfit sprite based on gender
  const outfitOptions = OUTFIT_OPTIONS[gender];
  const selectedOutfit = outfitOptions.find(o => o.id === topId) || outfitOptions[0];

  // Head size for scaling
  const headSize = 70 * scale;
  
  // Default dimensions for outfit
  const defaultOutfitH = 145;
  const defaultOutfitW = 70;
  const outfitH = 'spritesheet' in selectedOutfit && selectedOutfit.spritesheet ? selectedOutfit.spritesheet.h : defaultOutfitH;
  const outfitW = 'spritesheet' in selectedOutfit && selectedOutfit.spritesheet ? selectedOutfit.spritesheet.w : defaultOutfitW;
  const outfitHeight = outfitH * scale;
  const outfitWidth = outfitW * scale;
  
  const useSprite = 'spritesheet' in selectedOutfit && selectedOutfit.spritesheet;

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
          width: outfitWidth,
          height: outfitHeight + headSize * 0.5, // Overlap head with body
          marginBottom: 8,
        }}
      >
        {/* Outfit/Body layer */}
        {useSprite && selectedOutfit.spritesheet ? (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: selectedOutfit.spritesheet.w,
              height: selectedOutfit.spritesheet.h,
              overflow: 'hidden',
              transform: `translateX(-50%) scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
          >
            <img
              src="/avatars/spritesheet.png"
              alt="Outfit"
              draggable={false}
              style={{
                position: 'absolute',
                left: -selectedOutfit.spritesheet.x,
                top: -selectedOutfit.spritesheet.y,
                imageRendering: 'pixelated',
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            />
          </div>
        ) : selectedOutfit.src ? (
          <img
            src={selectedOutfit.src}
            alt="Outfit"
            draggable={false}
            style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              height: outfitHeight,
              transform: 'translateX(-50%)',
              imageRendering: 'pixelated',
              userSelect: 'none',
              pointerEvents: 'none',
              objectFit: 'contain',
            }}
          />
        ) : null}

        {/* Head layer - using individual images */}
        <img
          src={selectedHair.src}
          alt="Head"
          draggable={false}
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            width: headSize,
            height: headSize,
            transform: 'translateX(-50%)',
            imageRendering: 'pixelated',
            userSelect: 'none',
            pointerEvents: 'none',
            objectFit: 'contain',
          }}
        />
      </div>
    </div>
  );
};

export default PixelAvatarLayered;

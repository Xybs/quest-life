import React from 'react';
import { cn } from '@/lib/utils';

// Sprite sheet configuration - based on the uploaded image
// The sprite sheet has specific positions for each element
const SPRITE_SHEET = '/avatars/spritesheet.png';

// Hair options mapped to sprite sheet positions (row, column)
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto Clássico', row: 0, col: 0 },
    { id: 'hair_m_02', name: 'Espetado', row: 0, col: 1 },
    { id: 'hair_m_03', name: 'Azul Selvagem', row: 0, col: 2 },
    { id: 'hair_m_04', name: 'Preto Liso', row: 0, col: 3 },
    { id: 'hair_m_05', name: 'Castanho Médio', row: 0, col: 4 },
    { id: 'hair_m_06', name: 'Castanho Claro', row: 0, col: 5 },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Ruivo Longo', row: 1, col: 0 },
    { id: 'hair_f_02', name: 'Castanho Curto', row: 1, col: 1 },
    { id: 'hair_f_03', name: 'Loiro Ondulado', row: 1, col: 2 },
    { id: 'hair_f_04', name: 'Castanho Médio', row: 1, col: 3 },
    { id: 'hair_f_05', name: 'Preto Curto', row: 1, col: 4 },
  ],
};

// Body options (row 2, first 2 sprites)
export const BODY_OPTIONS = {
  Masculino: { id: 'base_m_01', name: 'Masculino', row: 2, col: 0 },
  Feminino: { id: 'base_f_01', name: 'Feminino', row: 2, col: 1 },
};

// Boots option (row 2, col 2)
export const BOOTS_OPTIONS = [
  { id: 'boots_01', name: 'Botas Marrons', row: 2, col: 2 },
];

// Outfit options (row 2, cols 3-6) - full body outfits with clothes
export const OUTFIT_OPTIONS = [
  { id: 'outfit_01', name: 'Guerreiro Azul', row: 2, col: 3 },
  { id: 'outfit_02', name: 'Mago Real', row: 2, col: 4 },
  { id: 'outfit_03', name: 'Ranger Couro', row: 2, col: 5 },
  { id: 'outfit_04', name: 'Mago Branco', row: 2, col: 6 },
];

// Sprite dimensions (approximate based on image analysis)
const SPRITE_CONFIG = {
  // Hair sprites are approximately 100x80 pixels
  hair: { width: 100, height: 80 },
  // Body sprites are approximately 80x120 pixels  
  body: { width: 80, height: 120 },
  // Boots are approximately 50x40 pixels
  boots: { width: 50, height: 40 },
  // Outfit sprites are approximately 80x120 pixels
  outfit: { width: 80, height: 120 },
};

// Row Y positions in the sprite sheet (approximate)
const ROW_POSITIONS = {
  0: 0,      // Male hair row
  1: 100,    // Female hair row
  2: 200,    // Bodies, boots, outfits row
};

// Column X positions (approximate, varies by row)
const COL_POSITIONS = {
  row0: [0, 120, 240, 360, 480, 600],     // Male hair columns
  row1: [0, 120, 240, 360, 480],           // Female hair columns
  row2: [0, 100, 200, 300, 420, 540, 660], // Bodies, boots, outfits columns
};

// Background color options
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

// Legacy palette exports for backwards compatibility
export const SKIN_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  skin_01: { name: 'Clara', colors: { base: '#f5d0b0', shadow: '#d4a574', highlight: '#fff0e0' } },
};

export const TOP_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  top_pal_01: { name: 'Azul', colors: { base: '#3b82f6', shadow: '#1e40af', highlight: '#60a5fa' } },
};

export const BOTTOM_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  bottom_pal_01: { name: 'Azul Escuro', colors: { base: '#1e3a5f', shadow: '#0f1f35', highlight: '#2d5a8a' } },
};

export const BOOTS_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  boots_pal_01: { name: 'Marrom', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
};

export const HAIR_COLORS: Record<string, { name: string; color: string }> = {
  hair_brown: { name: 'Castanho', color: '#4a3728' },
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
    sm: { container: 'w-20 h-24', scale: 0.5 },
    md: { container: 'w-28 h-32', scale: 0.7 },
    lg: { container: 'w-36 h-40', scale: 0.9 },
    xl: { container: 'w-48 h-56', scale: 1.2 },
  };

  const config = sizeConfig[size];

  // Find hair sprite info
  const hairOptions = HAIR_OPTIONS[gender];
  const selectedHair = hairOptions.find(h => h.id === hairId) || hairOptions[0];
  
  // Find outfit sprite info
  const selectedOutfit = OUTFIT_OPTIONS.find(o => o.id === topId) || OUTFIT_OPTIONS[0];

  // Calculate sprite positions
  const getHairPosition = () => {
    const row = selectedHair.row;
    const colPositions = row === 0 ? COL_POSITIONS.row0 : COL_POSITIONS.row1;
    const x = colPositions[selectedHair.col] || 0;
    const y = ROW_POSITIONS[row as keyof typeof ROW_POSITIONS];
    return { x, y };
  };

  const getOutfitPosition = () => {
    const colPositions = COL_POSITIONS.row2;
    const x = colPositions[selectedOutfit.col] || 0;
    const y = ROW_POSITIONS[2];
    return { x, y };
  };

  const hairPos = getHairPosition();
  const outfitPos = getOutfitPosition();

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-xl overflow-hidden',
        config.container,
        className
      )}
      style={{ 
        backgroundColor,
        imageRendering: 'pixelated',
      }}
    >
      {/* Outfit/Body Layer */}
      <div
        className="absolute"
        style={{
          width: SPRITE_CONFIG.outfit.width * config.scale,
          height: SPRITE_CONFIG.outfit.height * config.scale,
          backgroundImage: `url(${SPRITE_SHEET})`,
          backgroundPosition: `-${outfitPos.x * config.scale}px -${outfitPos.y * config.scale}px`,
          backgroundSize: `${800 * config.scale}px auto`,
          imageRendering: 'pixelated',
          bottom: '10%',
        }}
      />
      
      {/* Hair Layer */}
      <div
        className="absolute"
        style={{
          width: SPRITE_CONFIG.hair.width * config.scale,
          height: SPRITE_CONFIG.hair.height * config.scale,
          backgroundImage: `url(${SPRITE_SHEET})`,
          backgroundPosition: `-${hairPos.x * config.scale}px -${hairPos.y * config.scale}px`,
          backgroundSize: `${800 * config.scale}px auto`,
          imageRendering: 'pixelated',
          top: '5%',
        }}
      />
    </div>
  );
};

export default PixelAvatarLayered;

import React from 'react';
import { cn } from '@/lib/utils';

// Hair color palettes based on the reference image
export const HAIR_COLORS: Record<string, { name: string; base: string; shadow: string; highlight: string }> = {
  brown: { name: 'Castanho', base: '#5c4033', shadow: '#3d2a22', highlight: '#7a5544' },
  dark_brown: { name: 'Castanho Escuro', base: '#3d2a22', shadow: '#2a1a15', highlight: '#5c4033' },
  black: { name: 'Preto', base: '#1a1a2e', shadow: '#0f0f1a', highlight: '#2d2d45' },
  blue: { name: 'Azul', base: '#3b7dd8', shadow: '#2456a5', highlight: '#5a9ef0' },
  red: { name: 'Ruivo', base: '#c83232', shadow: '#8b2222', highlight: '#e54545' },
  blonde: { name: 'Loiro', base: '#d4a52a', shadow: '#a67c1a', highlight: '#f0c040' },
};

// Skin tone palettes
export const SKIN_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  skin_01: { name: 'Clara', colors: { base: '#f5d0a9', shadow: '#d4a574', highlight: '#fff0e0' } },
  skin_02: { name: 'Média', colors: { base: '#c68642', shadow: '#8b5a2b', highlight: '#e0a060' } },
  skin_03: { name: 'Morena', colors: { base: '#8d5524', shadow: '#5c3a1a', highlight: '#a86830' } },
  skin_04: { name: 'Escura', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
};

// Outfit configurations based on reference
export const OUTFIT_OPTIONS: Record<string, { 
  name: string; 
  shirt: { base: string; shadow: string; highlight: string };
  pants: { base: string; shadow: string; highlight: string };
  boots: { base: string; shadow: string; highlight: string };
  accent?: string;
}> = {
  outfit_01: { 
    name: 'Guerreiro Azul',
    shirt: { base: '#3b7dd8', shadow: '#2456a5', highlight: '#5a9ef0' },
    pants: { base: '#3b7dd8', shadow: '#2456a5', highlight: '#5a9ef0' },
    boots: { base: '#5c4033', shadow: '#3d2a22', highlight: '#7a5544' },
  },
  outfit_02: { 
    name: 'Mago Real',
    shirt: { base: '#2456a5', shadow: '#1a3d7a', highlight: '#3b7dd8' },
    pants: { base: '#2456a5', shadow: '#1a3d7a', highlight: '#3b7dd8' },
    boots: { base: '#5c4033', shadow: '#3d2a22', highlight: '#7a5544' },
    accent: '#d4a52a',
  },
  outfit_03: { 
    name: 'Ranger Couro',
    shirt: { base: '#6b4423', shadow: '#4a2f18', highlight: '#8b5a30' },
    pants: { base: '#5c4033', shadow: '#3d2a22', highlight: '#7a5544' },
    boots: { base: '#3d2a22', shadow: '#2a1a15', highlight: '#5c4033' },
  },
  outfit_04: { 
    name: 'Mago Branco',
    shirt: { base: '#c83232', shadow: '#8b2222', highlight: '#e54545' },
    pants: { base: '#f0f0f0', shadow: '#c0c0c0', highlight: '#ffffff' },
    boots: { base: '#c83232', shadow: '#8b2222', highlight: '#e54545' },
  },
};

// Hair style options by gender
export const HAIR_OPTIONS = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto Clássico', defaultColor: 'brown' },
    { id: 'hair_m_02', name: 'Espetado', defaultColor: 'dark_brown' },
    { id: 'hair_m_03', name: 'Selvagem', defaultColor: 'blue' },
    { id: 'hair_m_04', name: 'Liso', defaultColor: 'black' },
    { id: 'hair_m_05', name: 'Médio', defaultColor: 'brown' },
    { id: 'hair_m_06', name: 'Ondulado', defaultColor: 'dark_brown' },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Longo Ruivo', defaultColor: 'red' },
    { id: 'hair_f_02', name: 'Curto', defaultColor: 'brown' },
    { id: 'hair_f_03', name: 'Ondulado Loiro', defaultColor: 'blonde' },
    { id: 'hair_f_04', name: 'Médio', defaultColor: 'brown' },
    { id: 'hair_f_05', name: 'Curto Preto', defaultColor: 'black' },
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

// Legacy exports for backward compatibility
export const TOP_PALETTES = OUTFIT_OPTIONS;
export const BOTTOM_PALETTES = SKIN_PALETTES;
export const BOOTS_PALETTES = SKIN_PALETTES;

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
  paletteSkin,
  backgroundColor,
  size = 'lg',
  className,
}) => {
  const sizeConfig = {
    sm: { scale: 2, container: 'w-16 h-20' },
    md: { scale: 3, container: 'w-24 h-28' },
    lg: { scale: 4, container: 'w-32 h-36' },
    xl: { scale: 5, container: 'w-40 h-48' },
  };

  const config = sizeConfig[size];
  const s = config.scale;

  // Get colors
  const skin = SKIN_PALETTES[paletteSkin] || SKIN_PALETTES.skin_01;
  const outfit = OUTFIT_OPTIONS[topId] || OUTFIT_OPTIONS.outfit_01;
  
  // Get hair color based on hair style
  const hairOptions = HAIR_OPTIONS[gender];
  const selectedHair = hairOptions.find(h => h.id === hairId) || hairOptions[0];
  const hairPalette = HAIR_COLORS[selectedHair.defaultColor] || HAIR_COLORS.brown;

  const isFemale = gender === 'Feminino';

  // Color shortcuts
  const O = '#1a1a2e'; // outline
  const H = hairPalette.base;
  const HD = hairPalette.shadow;
  const HL = hairPalette.highlight;
  const B = skin.colors.base;
  const BD = skin.colors.shadow;
  const BL = skin.colors.highlight;
  const S = outfit.shirt.base;
  const SD = outfit.shirt.shadow;
  const SL = outfit.shirt.highlight;
  const P = outfit.pants.base;
  const PD = outfit.pants.shadow;
  const SH = outfit.boots.base;
  const SHD = outfit.boots.shadow;
  const SHL = outfit.boots.highlight;
  const A = outfit.accent || S;
  const _ = null;

  // Build the sprite pixel by pixel - FF1 style (16x24 base)
  const sprite: (string | null)[][] = isFemale ? [
    // Female character with longer/styled hair
    [_, _, _, _, O, O, O, O, O, O, O, O, _, _, _, _],
    [_, _, _, O, H, H, H, H, H, H, H, H, O, _, _, _],
    [_, _, O, H, HL, H, H, H, H, H, H, HL, H, O, _, _],
    [_, O, H, H, H, HL, H, H, H, H, HL, H, H, H, O, _],
    [_, O, HD, H, H, H, H, H, H, H, H, H, H, HD, O, _],
    [_, O, H, O, O, O, O, O, O, O, O, O, O, H, O, _],
    [_, O, HD, O, B, B, B, B, B, B, B, B, O, HD, O, _],
    [_, _, O, O, B, O, BL, B, B, BL, O, B, O, O, _, _],
    [_, _, _, O, B, B, B, BD, BD, B, B, B, O, _, _, _],
    [_, _, _, O, B, '#d88080', B, B, B, B, '#d88080', B, O, _, _, _],
    [_, _, _, O, BD, B, B, '#c06060', '#c06060', B, B, BD, O, _, _, _],
    [_, _, _, _, O, O, B, B, B, B, O, O, _, _, _, _],
    [_, _, _, O, O, S, S, S, S, S, S, O, O, _, _, _],
    [_, _, O, S, S, SL, S, S, S, S, SL, S, S, O, _, _],
    [_, O, S, S, A, S, S, S, S, S, S, A, S, S, O, _],
    [_, O, B, O, SD, S, S, S, S, S, S, SD, O, B, O, _],
    [_, _, O, O, S, S, S, S, S, S, S, S, O, O, _, _],
    [_, _, _, O, P, P, P, O, O, P, P, P, O, _, _, _],
    [_, _, _, O, P, P, O, _, _, O, P, P, O, _, _, _],
    [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _],
    [_, _, _, O, PD, PD, O, _, _, O, PD, PD, O, _, _, _],
    [_, _, O, SH, SH, SH, O, _, _, O, SH, SH, SH, O, _, _],
    [_, _, O, SHL, SH, SHD, O, _, _, O, SHD, SH, SHL, O, _, _],
    [_, _, O, O, O, O, O, _, _, O, O, O, O, O, _, _],
  ] : [
    // Male character
    [_, _, _, _, O, O, O, O, O, O, O, O, _, _, _, _],
    [_, _, _, O, H, H, H, H, H, H, H, H, O, _, _, _],
    [_, _, O, H, HL, HL, H, H, H, H, HL, HL, H, O, _, _],
    [_, _, O, H, H, H, HL, H, H, HL, H, H, H, O, _, _],
    [_, _, O, HD, H, H, H, H, H, H, H, H, HD, O, _, _],
    [_, _, O, O, O, O, O, O, O, O, O, O, O, O, _, _],
    [_, _, _, O, B, B, B, B, B, B, B, B, O, _, _, _],
    [_, _, _, O, B, O, BL, B, B, BL, O, B, O, _, _, _],
    [_, _, _, O, BL, B, B, BD, BD, B, B, BL, O, _, _, _],
    [_, _, _, O, B, B, B, B, B, B, B, B, O, _, _, _],
    [_, _, _, O, BD, B, B, B, B, B, B, BD, O, _, _, _],
    [_, _, _, _, O, O, BD, BD, BD, BD, O, O, _, _, _, _],
    [_, _, O, O, O, S, S, S, S, S, S, O, O, O, _, _],
    [_, O, S, S, S, SL, S, S, S, S, SL, S, S, S, O, _],
    [_, O, S, S, A, S, S, S, S, S, S, A, S, S, O, _],
    [_, O, B, O, SD, S, S, S, S, S, S, SD, O, B, O, _],
    [_, _, O, O, S, S, S, S, S, S, S, S, O, O, _, _],
    [_, _, _, O, P, P, P, O, O, P, P, P, O, _, _, _],
    [_, _, _, O, P, P, O, _, _, O, P, P, O, _, _, _],
    [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _],
    [_, _, _, O, PD, PD, O, _, _, O, PD, PD, O, _, _, _],
    [_, _, O, SH, SH, SH, O, _, _, O, SH, SH, SH, O, _, _],
    [_, _, O, SHL, SH, SHD, O, _, _, O, SHD, SH, SHL, O, _, _],
    [_, _, O, O, O, O, O, _, _, O, O, O, O, O, _, _],
  ];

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
          width: 16 * s,
          height: sprite.length * s,
          imageRendering: 'pixelated',
        }}
      >
        {sprite.map((row, y) =>
          row.map((color, x) =>
            color ? (
              <div
                key={`${x}-${y}`}
                style={{
                  position: 'absolute',
                  left: x * s,
                  top: y * s,
                  width: s,
                  height: s,
                  backgroundColor: color,
                }}
              />
            ) : null
          )
        )}
      </div>
    </div>
  );
};

export default PixelAvatarLayered;

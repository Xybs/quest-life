import React from 'react';
import { cn } from '@/lib/utils';

// Palette definitions for skin tones
export const SKIN_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  skin_01: { name: 'Clara', colors: { base: '#f5d0b0', shadow: '#d4a574', highlight: '#fff0e0' } },
  skin_02: { name: 'Média', colors: { base: '#c68642', shadow: '#8b5a2b', highlight: '#e0a060' } },
  skin_03: { name: 'Morena', colors: { base: '#8d5524', shadow: '#5c3a1a', highlight: '#a86830' } },
  skin_04: { name: 'Escura', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
};

// Palette definitions for clothing
export const TOP_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  top_pal_01: { name: 'Azul', colors: { base: '#3b82f6', shadow: '#1e40af', highlight: '#60a5fa' } },
  top_pal_02: { name: 'Vermelho', colors: { base: '#ef4444', shadow: '#991b1b', highlight: '#f87171' } },
  top_pal_03: { name: 'Verde', colors: { base: '#22c55e', shadow: '#166534', highlight: '#4ade80' } },
  top_pal_04: { name: 'Roxo', colors: { base: '#a855f7', shadow: '#6b21a8', highlight: '#c084fc' } },
  top_pal_05: { name: 'Branco', colors: { base: '#e5e7eb', shadow: '#9ca3af', highlight: '#f9fafb' } },
  top_pal_06: { name: 'Preto', colors: { base: '#374151', shadow: '#1f2937', highlight: '#6b7280' } },
};

export const BOTTOM_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  bottom_pal_01: { name: 'Azul Escuro', colors: { base: '#1e3a5f', shadow: '#0f1f35', highlight: '#2d5a8a' } },
  bottom_pal_02: { name: 'Marrom', colors: { base: '#8b4513', shadow: '#5c2d0e', highlight: '#a0522d' } },
  bottom_pal_03: { name: 'Cinza', colors: { base: '#4b5563', shadow: '#1f2937', highlight: '#6b7280' } },
  bottom_pal_04: { name: 'Bege', colors: { base: '#d4a574', shadow: '#a67c52', highlight: '#e8c9a0' } },
  bottom_pal_05: { name: 'Verde', colors: { base: '#166534', shadow: '#0a3d1e', highlight: '#22c55e' } },
};

export const BOOTS_PALETTES: Record<string, { name: string; colors: { base: string; shadow: string; highlight: string } }> = {
  boots_pal_01: { name: 'Marrom', colors: { base: '#5c3a1a', shadow: '#3d2510', highlight: '#7a4c28' } },
  boots_pal_02: { name: 'Preto', colors: { base: '#1f2937', shadow: '#0f0f0f', highlight: '#374151' } },
  boots_pal_03: { name: 'Cinza', colors: { base: '#6b7280', shadow: '#374151', highlight: '#9ca3af' } },
  boots_pal_04: { name: 'Vermelho', colors: { base: '#991b1b', shadow: '#5c1010', highlight: '#b91c1c' } },
};

// Hair options by gender
export const HAIR_OPTIONS: Record<string, { id: string; name: string; gender: 'Masculino' | 'Feminino' }[]> = {
  Masculino: [
    { id: 'hair_m_01', name: 'Curto', gender: 'Masculino' },
    { id: 'hair_m_02', name: 'Espetado', gender: 'Masculino' },
    { id: 'hair_m_03', name: 'Longo', gender: 'Masculino' },
  ],
  Feminino: [
    { id: 'hair_f_01', name: 'Longo', gender: 'Feminino' },
    { id: 'hair_f_02', name: 'Curto', gender: 'Feminino' },
    { id: 'hair_f_03', name: 'Rabo de Cavalo', gender: 'Feminino' },
  ],
};

// Hair color palettes
export const HAIR_COLORS: Record<string, { name: string; color: string }> = {
  hair_brown: { name: 'Castanho', color: '#4a3728' },
  hair_black: { name: 'Preto', color: '#1a1a2e' },
  hair_blonde: { name: 'Loiro', color: '#d4a574' },
  hair_red: { name: 'Ruivo', color: '#8b3a3a' },
  hair_gray: { name: 'Grisalho', color: '#6b7280' },
  hair_blue: { name: 'Azul', color: '#3b82f6' },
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

// Helper to darken/lighten colors
const darken = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
  const B = Math.max(0, (num & 0x0000FF) - amt);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
};

const lighten = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
};

const PixelAvatarLayered: React.FC<PixelAvatarLayeredProps> = ({
  gender,
  paletteSkin,
  paletteTop,
  paletteBottom,
  paletteBoots,
  hairColor = '#4a3728',
  backgroundColor,
  bottomId,
  size = 'lg',
  className,
}) => {
  const sizeConfig = {
    sm: { scale: 3, container: 'w-16 h-24' },
    md: { scale: 4, container: 'w-20 h-28' },
    lg: { scale: 5, container: 'w-24 h-32' },
    xl: { scale: 6, container: 'w-28 h-40' },
  };

  const config = sizeConfig[size];
  const s = config.scale;

  // Get palette colors
  const skin = SKIN_PALETTES[paletteSkin] || SKIN_PALETTES.skin_01;
  const top = TOP_PALETTES[paletteTop] || TOP_PALETTES.top_pal_01;
  const bottom = BOTTOM_PALETTES[paletteBottom] || BOTTOM_PALETTES.bottom_pal_01;
  const boots = BOOTS_PALETTES[paletteBoots] || BOOTS_PALETTES.boots_pal_01;
  
  const isShorts = bottomId === 'shorts_01';
  const isFemale = gender === 'Feminino';

  // Colors
  const O = '#1a1a2e'; // outline
  const H = hairColor;
  const HD = darken(hairColor, 30);
  const HL = lighten(hairColor, 15);
  const B = skin.colors.base;
  const BD = skin.colors.shadow;
  const BL = skin.colors.highlight;
  const S = top.colors.base;
  const SD = top.colors.shadow;
  const SL = top.colors.highlight;
  const P = bottom.colors.base;
  const PD = bottom.colors.shadow;
  const PL = bottom.colors.highlight;
  const SH = boots.colors.base;
  const SHD = boots.colors.shadow;
  const SHL = boots.colors.highlight;
  const _ = null;

  // Build sprite based on gender
  const sprite: (string | null)[][] = isFemale ? [
    // Female sprite - slightly different proportions
    [_, _, _, _, _, O, O, O, O, O, O, _, _, _, _, _],
    [_, _, _, _, O, H, H, H, H, H, H, O, _, _, _, _],
    [_, _, _, O, H, HL, H, H, H, H, HL, H, O, _, _, _],
    [_, _, O, H, H, H, H, H, H, H, H, H, H, O, _, _],
    [_, _, O, HD, O, O, O, O, O, O, O, O, HD, O, _, _],
    [_, _, _, O, B, B, B, B, B, B, B, B, O, _, _, _],
    [_, _, _, O, B, O, BL, B, B, BL, O, B, O, _, _, _],
    [_, _, _, O, BL, B, B, BD, BD, B, B, BL, O, _, _, _],
    [_, _, _, O, B, B, '#e8a0a0', B, B, '#e8a0a0', B, B, O, _, _, _],
    [_, _, _, _, O, B, B, '#c87070', '#c87070', B, B, O, _, _, _, _],
    [_, _, _, _, _, O, O, B, B, O, O, _, _, _, _, _],
    [_, _, _, _, O, O, S, S, S, S, O, O, _, _, _, _],
    [_, _, O, S, S, S, SL, S, S, SL, S, S, S, O, _, _],
    [_, O, SD, S, O, S, S, S, S, S, S, O, S, SD, O, _],
    [_, O, B, O, SD, SL, S, S, S, S, SL, SD, O, B, O, _],
    [_, _, O, O, S, S, S, S, S, S, S, S, O, O, _, _],
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
  ] : [
    // Male sprite
    [_, _, _, _, _, O, O, O, O, O, O, _, _, _, _, _],
    [_, _, _, _, O, H, H, H, H, H, H, O, _, _, _, _],
    [_, _, _, O, H, H, H, H, H, H, H, H, O, _, _, _],
    [_, _, _, O, HD, H, HL, H, H, HL, H, HD, O, _, _, _],
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
    [_, _, _, O, B, B, B, B, B, B, B, B, O, _, _, _],
    [_, _, _, O, B, O, BL, B, B, BL, O, B, O, _, _, _],
    [_, _, _, O, BL, B, B, BD, BD, B, B, BL, O, _, _, _],
    [_, _, _, O, BD, B, B, B, B, B, B, BD, O, _, _, _],
    [_, _, _, _, O, O, B, B, B, B, O, O, _, _, _, _],
    [_, _, _, _, _, O, BD, BD, BD, BD, O, _, _, _, _, _],
    [_, _, O, O, O, O, S, S, S, S, O, O, O, O, _, _],
    [_, O, S, S, S, S, S, S, S, S, S, S, S, S, O, _],
    [_, O, SD, S, O, S, SL, S, S, SL, S, O, S, SD, O, _],
    [_, O, B, O, SD, S, S, S, S, S, S, SD, O, B, O, _],
    [_, _, O, O, SD, S, S, S, S, S, S, SD, O, O, _, _],
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
  ];

  // Add pants/shorts
  if (isShorts) {
    sprite.push(
      [_, _, _, _, O, P, P, P, P, P, P, O, _, _, _, _],
      [_, _, _, O, P, PL, O, _, _, O, PL, P, O, _, _, _],
      [_, _, _, O, B, B, O, _, _, O, B, B, O, _, _, _],
      [_, _, _, O, B, BD, O, _, _, O, BD, B, O, _, _, _],
      [_, _, _, O, BD, BD, O, _, _, O, BD, BD, O, _, _, _],
      [_, _, O, O, SH, SH, O, _, _, O, SH, SH, O, O, _, _],
      [_, _, O, SHL, SH, SHD, O, _, _, O, SHD, SH, SHL, O, _, _],
    );
  } else {
    sprite.push(
      [_, _, _, _, O, P, P, P, P, P, P, O, _, _, _, _],
      [_, _, _, O, P, PL, PD, O, O, PD, PL, P, O, _, _, _],
      [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _],
      [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _],
      [_, _, _, O, PD, PD, O, _, _, O, PD, PD, O, _, _, _],
      [_, _, O, O, SH, SH, O, _, _, O, SH, SH, O, O, _, _],
      [_, _, O, SHL, SH, SHD, O, _, _, O, SHD, SH, SHL, O, _, _],
    );
  }

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-lg overflow-hidden',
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

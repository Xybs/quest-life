import React from 'react';
import { cn } from '@/lib/utils';

interface PixelAvatarFFProps {
  bodyColor: string;
  shirtColor: string;
  pantsColor: string;
  shorts: boolean;
  shoesColor: string;
  backgroundColor: string;
  hairColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

// Helper to darken color for shadows
const darken = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
  const B = Math.max(0, (num & 0x0000FF) - amt);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
};

const PixelAvatarFF: React.FC<PixelAvatarFFProps> = ({
  bodyColor,
  shirtColor,
  pantsColor,
  shorts,
  shoesColor,
  backgroundColor,
  hairColor = '#8B4513',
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

  // Colors
  const outline = '#1a1a2e';
  const hairDark = darken(hairColor, 30);
  const bodyDark = darken(bodyColor, 25);
  const shirtDark = darken(shirtColor, 30);
  const pantsDark = darken(pantsColor, 25);

  // FF1 sprite is 16 wide x 24 tall
  // Using a grid-based approach with explicit pixel placement
  
  // Each row is an array of colors, null = transparent
  // O = outline, H = hair, HD = hair dark, B = body, BD = body dark
  // S = shirt, SD = shirt dark, P = pants, PD = pants dark, SH = shoes
  
  const O = outline;
  const H = hairColor;
  const HD = hairDark;
  const B = bodyColor;
  const BD = bodyDark;
  const S = shirtColor;
  const SD = shirtDark;
  const P = pantsColor;
  const PD = pantsDark;
  const SH = shoesColor;
  const _ = null; // transparent

  // 16x24 FF1-style sprite grid
  const sprite: (string | null)[][] = [
    // Row 0-1: Hair top
    [_, _, _, _, _, O, O, O, O, O, O, _, _, _, _, _],
    [_, _, _, _, O, H, H, H, H, H, H, O, _, _, _, _],
    // Row 2-3: Hair sides + forehead
    [_, _, _, O, H, H, H, H, H, H, H, H, O, _, _, _],
    [_, _, _, O, HD, H, H, H, H, H, H, HD, O, _, _, _],
    // Row 4: Face top with hair bangs
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
    // Row 5-6: Face with eyes
    [_, _, _, O, B, B, B, B, B, B, B, B, O, _, _, _],
    [_, _, _, O, B, O, B, B, B, B, O, B, O, _, _, _],
    // Row 7-8: Face lower (nose, mouth area)
    [_, _, _, O, B, B, B, BD, BD, B, B, B, O, _, _, _],
    [_, _, _, O, BD, B, B, B, B, B, B, BD, O, _, _, _],
    // Row 9: Chin
    [_, _, _, _, O, O, B, B, B, B, O, O, _, _, _, _],
    // Row 10: Neck
    [_, _, _, _, _, O, BD, BD, BD, BD, O, _, _, _, _, _],
    // Row 11-12: Shoulders
    [_, _, O, O, O, O, S, S, S, S, O, O, O, O, _, _],
    [_, O, S, S, S, S, S, S, S, S, S, S, S, S, O, _],
    // Row 13-14: Torso + Arms
    [_, O, SD, S, O, S, S, S, S, S, S, O, S, SD, O, _],
    [_, O, B, O, SD, S, S, S, S, S, S, SD, O, B, O, _],
    // Row 15: Hands + Lower torso
    [_, _, O, O, SD, S, S, S, S, S, S, SD, O, O, _, _],
    // Row 16: Belt area
    [_, _, _, O, O, O, O, O, O, O, O, O, O, _, _, _],
  ];

  // Add pants/shorts and feet
  if (shorts) {
    // Shorts version
    sprite.push(
      [_, _, _, _, O, P, P, P, P, P, P, O, _, _, _, _], // 17
      [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _], // 18
      [_, _, _, O, B, B, O, _, _, O, B, B, O, _, _, _], // 19 legs
      [_, _, _, O, B, BD, O, _, _, O, BD, B, O, _, _, _], // 20
      [_, _, _, O, BD, BD, O, _, _, O, BD, BD, O, _, _, _], // 21
      [_, _, O, O, SH, SH, O, _, _, O, SH, SH, O, O, _, _], // 22 shoes
      [_, _, O, SH, SH, SH, O, _, _, O, SH, SH, SH, O, _, _], // 23
    );
  } else {
    // Full pants version
    sprite.push(
      [_, _, _, _, O, P, P, P, P, P, P, O, _, _, _, _], // 17
      [_, _, _, O, P, P, PD, O, O, PD, P, P, O, _, _, _], // 18
      [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _], // 19
      [_, _, _, O, P, PD, O, _, _, O, PD, P, O, _, _, _], // 20
      [_, _, _, O, PD, PD, O, _, _, O, PD, PD, O, _, _, _], // 21
      [_, _, O, O, SH, SH, O, _, _, O, SH, SH, O, O, _, _], // 22
      [_, _, O, SH, SH, SH, O, _, _, O, SH, SH, SH, O, _, _], // 23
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
      {/* Sprite container */}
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

export default PixelAvatarFF;

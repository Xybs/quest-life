import React from 'react';

interface LayeredAvatarProps {
  gender: 'Masculino' | 'Feminino';
  baseId: string;
  hairId: string;
  hairColor: string;
  topId: string;
  bottomId: string;
  bootsId: string;
  skinTone: string;
  topColor: string;
  bottomColor: string;
  bootsColor: string;
  accessoryId?: string | null;
  weaponId?: string | null;
  backgroundColor: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /**
   * Used to bust browser cache when sprite files are replaced but keep same filename.
   * Example: Date.now()
   */
  cacheKey?: string | number;
}

const SIZE_MAP = {
  sm: 64,
  md: 128,
  lg: 192,
  xl: 256,
};

// Skin tone brightness/saturation adjustments via CSS filter
const SKIN_FILTER_MAP: Record<string, string> = {
  'skin_01': 'brightness(1.2) saturate(0.85)', // Clara - lighter, less saturated
  'skin_02': 'brightness(1)', // Média - default (no change)
  'skin_03': 'brightness(0.65) saturate(1.15)', // Escura - darker, more saturated
  'skin_04': 'brightness(0.8) saturate(1.05)', // Morena - slightly darker
};

export function LayeredAvatar({
  gender,
  baseId,
  skinTone,
  backgroundColor,
  size = 'lg',
  cacheKey,
}: LayeredAvatarProps) {
  const pixelSize = SIZE_MAP[size];

  const basePath = `/avatars/base/${baseId}.png${cacheKey ? `?v=${cacheKey}` : ''}`;
  const skinFilter = SKIN_FILTER_MAP[skinTone] || '';

  return (
    <div
      className="relative rounded-lg overflow-hidden"
      style={{
        width: pixelSize,
        height: pixelSize,
        backgroundColor,
      }}
    >
      <img
        src={basePath}
        alt="Avatar"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          imageRendering: 'pixelated',
          filter: skinFilter,
        }}
        onError={(e) => {
          // Fallback: if base image doesn't load, hide it
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}

// Mini version for navigation/headers
export function MiniAvatar({
  gender,
  backgroundColor,
  size = 'sm',
  cacheKey,
}: {
  gender: 'Masculino' | 'Feminino';
  backgroundColor: string;
  size?: 'sm' | 'md';
  cacheKey?: string | number;
}) {
  const pixelSize = SIZE_MAP[size];
  const genderPrefix = gender === 'Masculino' ? 'm' : 'f';
  const basePath = `/avatars/base/base_${genderPrefix}_01.png${cacheKey ? `?v=${cacheKey}` : ''}`;

  return (
    <div
      className="relative rounded-full overflow-hidden"
      style={{
        width: pixelSize,
        height: pixelSize,
        backgroundColor,
      }}
    >
      <img
        src={basePath}
        alt="Avatar"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          imageRendering: 'pixelated',
        }}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}

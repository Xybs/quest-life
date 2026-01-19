import React from 'react';
import { cn } from '@/lib/utils';

import base1 from '@/assets/base/base_1.png';
import base2 from '@/assets/base/base_2.png';
import base3 from '@/assets/base/base_3.png';
import base4 from '@/assets/base/base_4.png';
import base5 from '@/assets/base/base_5.png';

const BASE_IMAGES: Record<number, string> = {
  1: base1,
  2: base2,
  3: base3,
  4: base4,
  5: base5,
};

const BASE_NAMES: Record<number, string> = {
  1: 'Acampamento Improvisado',
  2: 'Acampamento Básico',
  3: 'Acampamento Estabelecido',
  4: 'Posto Avançado',
  5: 'Fortaleza',
};

interface BaseImageProps {
  level: number;
  className?: string;
  showLabel?: boolean;
}

export const BaseImage: React.FC<BaseImageProps> = ({ 
  level, 
  className,
  showLabel = true 
}) => {
  // Clamp level between 1 and 5
  const clampedLevel = Math.max(1, Math.min(5, level));
  const imageSrc = BASE_IMAGES[clampedLevel];
  const baseName = BASE_NAMES[clampedLevel];

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative">
        <img
          src={imageSrc}
          alt={baseName}
          className="w-full max-w-md h-auto object-contain"
          style={{ imageRendering: 'pixelated' }}
        />
        {/* Glow effect for higher levels */}
        {clampedLevel >= 4 && (
          <div className="absolute inset-0 bg-gradient-to-t from-accent/20 to-transparent pointer-events-none rounded-lg" />
        )}
      </div>
      {showLabel && (
        <div className="mt-3 text-center">
          <p className="text-lg font-semibold text-foreground">{baseName}</p>
          <p className="text-sm text-muted-foreground">Nível {clampedLevel}</p>
        </div>
      )}
    </div>
  );
};

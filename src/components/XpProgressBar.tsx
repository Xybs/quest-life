import React from 'react';
import { getXpForNextLevel, getXpProgress } from '@/types/database';
import { InfoIcon } from './mentor/InfoIcon';

interface XpProgressBarProps {
  xp: number;
  level: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showInfoIcon?: boolean;
}

const XpProgressBar: React.FC<XpProgressBarProps> = ({ 
  xp, 
  level, 
  showLabel = true,
  size = 'md',
  showInfoIcon = false
}) => {
  const progress = getXpProgress(xp, level);
  const xpNeeded = getXpForNextLevel(level);
  
  const heightClass = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  }[size];

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-sm mb-2">
          <span className="flex items-center gap-1.5 text-accent font-semibold">
            {xp} XP
            {showInfoIcon && <InfoIcon topic="xp" size="sm" />}
          </span>
          <span className="text-muted-foreground">{xpNeeded} XP</span>
        </div>
      )}
      <div className={`xp-bar ${heightClass}`}>
        <div 
          className="xp-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Próximo nível: {xpNeeded - xp} XP restantes
        </p>
      )}
    </div>
  );
};

export default XpProgressBar;

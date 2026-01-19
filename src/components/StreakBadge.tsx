import React from 'react';
import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { InfoIcon } from './mentor/InfoIcon';

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animate?: boolean;
  showInfoIcon?: boolean;
}

const StreakBadge: React.FC<StreakBadgeProps> = ({ 
  streak, 
  size = 'md',
  showLabel = true,
  animate = false,
  showInfoIcon = false
}) => {
  const sizeClasses = {
    sm: 'text-sm gap-1',
    md: 'text-base gap-1.5',
    lg: 'text-lg gap-2',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const isOnFire = streak >= 7;
  const isBurning = streak >= 14;

  return (
    <div 
      className={cn(
        'flex items-center font-semibold',
        sizeClasses[size],
        animate && 'animate-pulse'
      )}
    >
      <div className={cn(
        'relative',
        isOnFire && 'drop-shadow-[0_0_8px_hsl(var(--streak))]',
        isBurning && 'drop-shadow-[0_0_12px_hsl(var(--streak))]'
      )}>
        <Flame 
          className={cn(
            iconSizes[size],
            'text-streak transition-all duration-300',
            isOnFire && 'scale-110',
            isBurning && 'scale-125'
          )} 
        />
        {isBurning && (
          <Flame 
            className={cn(
              iconSizes[size],
              'absolute top-0 left-0 text-orange-400 opacity-50 animate-ping'
            )} 
          />
        )}
      </div>
      <span className="text-streak">{streak}</span>
      {showLabel && (
        <span className="text-muted-foreground font-normal text-sm">
          {streak === 1 ? 'dia' : 'dias'}
        </span>
      )}
      {showInfoIcon && <InfoIcon topic="streak" size="sm" />}
    </div>
  );
};

export default StreakBadge;

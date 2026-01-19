import React from 'react';
import { cn } from '@/lib/utils';

interface MentorPortraitProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animate?: boolean;
}

export const MentorPortrait: React.FC<MentorPortraitProps> = ({
  size = 'md',
  className,
  animate = false
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32'
  };

  return (
    <div 
      className={cn(
        'relative rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 border-2 border-primary/30 flex items-center justify-center',
        sizeClasses[size],
        animate && 'animate-pulse',
        className
      )}
    >
      {/* Pixel art placeholder - sage/mentor character */}
      <svg
        viewBox="0 0 32 32"
        className={cn(
          'pixelated',
          size === 'sm' ? 'w-8 h-8' : size === 'md' ? 'w-14 h-14' : 'w-24 h-24'
        )}
        style={{ imageRendering: 'pixelated' }}
      >
        {/* Hood/Robe */}
        <rect x="8" y="4" width="16" height="4" fill="#4a5568" />
        <rect x="6" y="8" width="20" height="2" fill="#4a5568" />
        <rect x="5" y="10" width="22" height="2" fill="#4a5568" />
        
        {/* Face */}
        <rect x="10" y="10" width="12" height="10" fill="#d4a574" />
        <rect x="8" y="12" width="2" height="6" fill="#d4a574" />
        <rect x="22" y="12" width="2" height="6" fill="#d4a574" />
        
        {/* Eyes */}
        <rect x="12" y="13" width="2" height="2" fill="#2d3748" />
        <rect x="18" y="13" width="2" height="2" fill="#2d3748" />
        <rect x="12" y="13" width="1" height="1" fill="#ffffff" />
        <rect x="18" y="13" width="1" height="1" fill="#ffffff" />
        
        {/* Eyebrows */}
        <rect x="11" y="12" width="4" height="1" fill="#718096" />
        <rect x="17" y="12" width="4" height="1" fill="#718096" />
        
        {/* Beard */}
        <rect x="11" y="18" width="10" height="2" fill="#a0aec0" />
        <rect x="12" y="20" width="8" height="2" fill="#a0aec0" />
        <rect x="13" y="22" width="6" height="2" fill="#a0aec0" />
        <rect x="14" y="24" width="4" height="2" fill="#a0aec0" />
        
        {/* Robe body */}
        <rect x="6" y="20" width="5" height="10" fill="#4a5568" />
        <rect x="21" y="20" width="5" height="10" fill="#4a5568" />
        <rect x="11" y="26" width="10" height="6" fill="#4a5568" />
        
        {/* Staff hint */}
        <rect x="4" y="16" width="2" height="14" fill="#8b5a2b" />
        <rect x="3" y="14" width="4" height="3" fill="#ffd700" />
      </svg>
      
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/10 pointer-events-none" />
    </div>
  );
};

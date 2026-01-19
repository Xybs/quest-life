import React from 'react';
import { cn } from '@/lib/utils';
import mentorImage from '@/assets/mentor-portrait.png';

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
      <img
        src={mentorImage}
        alt="O Mentor"
        className="w-full h-full object-cover"
        style={{ imageRendering: 'pixelated' }}
      />
      
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/10 pointer-events-none" />
    </div>
  );
};

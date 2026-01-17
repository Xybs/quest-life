import React from 'react';
import { Sparkles } from 'lucide-react';

interface LevelBadgeProps {
  level: number;
  animate?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const LevelBadge: React.FC<LevelBadgeProps> = ({ 
  level, 
  animate = false,
  size = 'md' 
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-lg px-4 py-2',
  }[size];

  return (
    <div 
      className={`
        level-badge ${sizeClasses}
        ${animate ? 'level-up-animation' : ''}
      `}
    >
      <Sparkles className="w-4 h-4 mr-1" />
      <span>Nível {level}</span>
    </div>
  );
};

export default LevelBadge;

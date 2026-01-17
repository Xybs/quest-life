import React from 'react';
import { TaskDifficulty } from '@/types/database';
import { Flame, Zap, Star } from 'lucide-react';

interface DifficultyBadgeProps {
  difficulty: TaskDifficulty;
  showXp?: boolean;
  xpReward?: number;
}

const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ 
  difficulty, 
  showXp = false,
  xpReward 
}) => {
  const config = {
    'Fácil': {
      className: 'difficulty-easy',
      icon: Star,
      label: 'Fácil',
    },
    'Média': {
      className: 'difficulty-medium',
      icon: Zap,
      label: 'Média',
    },
    'Difícil': {
      className: 'difficulty-hard',
      icon: Flame,
      label: 'Difícil',
    },
  }[difficulty];

  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
      {showXp && xpReward && (
        <span className="text-xs text-accent font-semibold">
          +{xpReward} XP
        </span>
      )}
    </div>
  );
};

export default DifficultyBadge;

import React from 'react';
import { TaskDifficulty } from '@/types/database';
import { Flame, Zap, Star, Sword } from 'lucide-react';

interface DifficultyBadgeProps {
  difficulty: TaskDifficulty;
  showXp?: boolean;
  xpReward?: number;
  isDanoClass?: boolean;
}

const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ 
  difficulty, 
  showXp = false,
  xpReward,
  isDanoClass = false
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
        <span className="inline-flex items-center gap-1 text-xs text-accent font-semibold">
          +{xpReward} XP
          {isDanoClass && (
            <span className="inline-flex items-center gap-0.5 text-red-500" title="Bônus de classe Dano: +2% XP">
              <Sword className="w-3 h-3" />
              <span className="text-[10px]">+2%</span>
            </span>
          )}
        </span>
      )}
    </div>
  );
};

export default DifficultyBadge;

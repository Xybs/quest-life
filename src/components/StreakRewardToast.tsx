import React, { useEffect, useState } from 'react';
import { Flame, Gem } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ShardIcon } from '@/components/ShardsBadge';

interface StreakRewardToastProps {
  streak: number;
  shardsEarned: number;
  onComplete: () => void;
}

const StreakRewardToast: React.FC<StreakRewardToastProps> = ({
  streak,
  shardsEarned,
  onComplete,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 300);
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={cn(
        'fixed top-20 left-1/2 -translate-x-1/2 z-50 transition-all duration-300',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      )}
    >
      <div className="glass-card border-2 border-streak/50 p-6 rounded-xl shadow-[0_0_30px_hsl(var(--streak)/0.3)] animate-pulse">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Flame className="h-12 w-12 text-streak animate-bounce" />
            <div className="absolute inset-0 h-12 w-12 bg-streak/30 rounded-full blur-xl" />
          </div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">🔥 Streak de</p>
            <p className="text-3xl font-bold text-streak">{streak} dias!</p>
            <div className="flex items-center justify-center gap-2 mt-2 bg-shard/10 rounded-lg px-3 py-1">
              <ShardIcon className="h-5 w-5" />
              <span className="font-bold text-shard">+{shardsEarned}</span>
              <span className="text-sm text-muted-foreground">Shards</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreakRewardToast;

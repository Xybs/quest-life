import React from 'react';
import { useWeeklySummary } from '@/hooks/useWeeklySummary';
import { Flame, Zap, CheckCircle2, Trophy } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const WeeklySummaryCard: React.FC = () => {
  const { summary, loading } = useWeeklySummary();

  if (loading) {
    return (
      <div className="glass-card p-6">
        <Skeleton className="h-6 w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const stats = [
    {
      icon: Zap,
      label: 'XP Ganho',
      value: summary.total_xp,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      icon: CheckCircle2,
      label: 'Tarefas',
      value: summary.tasks_completed,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      icon: Flame,
      label: 'Streak Atual',
      value: `${summary.current_streak} dias`,
      color: 'text-streak',
      bgColor: 'bg-streak/10',
    },
    {
      icon: Trophy,
      label: 'Maior Streak',
      value: `${summary.longest_streak} dias`,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        📊 Resumo da Semana
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div 
            key={stat.label}
            className={`${stat.bgColor} rounded-lg p-4 text-center transition-transform hover:scale-105`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <stat.icon className={`h-6 w-6 ${stat.color} mx-auto mb-2`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeeklySummaryCard;

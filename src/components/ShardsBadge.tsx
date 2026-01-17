import { Gem } from 'lucide-react';

interface ShardsBadgeProps {
  shards: number;
  size?: 'sm' | 'md' | 'lg';
}

export function ShardsBadge({ shards, size = 'md' }: ShardsBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full bg-shard/20 text-shard font-medium ${sizeClasses[size]}`}>
      <Gem className={iconSizes[size]} />
      <span>{shards.toLocaleString('pt-BR')}</span>
    </div>
  );
}

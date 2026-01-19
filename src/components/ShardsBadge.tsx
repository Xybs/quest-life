import { LucideProps } from 'lucide-react';

// Custom Shard icon - red mineral fragment
const ShardIcon = ({ className, ...props }: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="0"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M12 2L6 8l6 14 6-14-6-6z" fill="currentColor" opacity="0.9" />
    <path d="M12 2L6 8l3 7 3-9z" fill="currentColor" opacity="0.7" />
    <path d="M12 2l6 6-3 7-3-9z" fill="currentColor" opacity="1" />
    <path d="M9 15l3 7 3-7-3-2-3 2z" fill="currentColor" opacity="0.8" />
  </svg>
);
import { InfoIcon } from './mentor/InfoIcon';

interface ShardsBadgeProps {
  shards: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showInfoIcon?: boolean;
}

export function ShardsBadge({ shards, size = 'md', showLabel = true, showInfoIcon = false }: ShardsBadgeProps) {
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
      <ShardIcon className={iconSizes[size]} />
      {showLabel && <span>{shards.toLocaleString('pt-BR')}</span>}
      {showInfoIcon && <InfoIcon topic="shards" size="sm" />}
    </div>
  );
}

export { ShardIcon };

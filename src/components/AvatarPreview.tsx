import { cn } from '@/lib/utils';

interface AvatarPreviewProps {
  headImageUrl: string | null;
  bodyImageUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { container: 'w-16 h-20', body: 'w-16 h-16', head: 'w-10 h-10' },
  md: { container: 'w-24 h-32', body: 'w-24 h-24', head: 'w-16 h-16' },
  lg: { container: 'w-32 h-44', body: 'w-32 h-32', head: 'w-20 h-20' },
};

export function AvatarPreview({ 
  headImageUrl, 
  bodyImageUrl, 
  size = 'md',
  className 
}: AvatarPreviewProps) {
  const config = sizeConfig[size];

  return (
    <div className={cn('relative flex flex-col items-center', config.container, className)}>
      {/* Head layer (on top) */}
      {headImageUrl ? (
        <img
          src={headImageUrl}
          alt="Avatar head"
          className={cn(
            config.head,
            'object-contain z-10 relative',
            'image-rendering-pixelated'
          )}
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <div className={cn(
          config.head,
          'bg-muted rounded-full flex items-center justify-center text-muted-foreground text-xs'
        )}>
          ?
        </div>
      )}

      {/* Body layer (base) */}
      {bodyImageUrl ? (
        <img
          src={bodyImageUrl}
          alt="Avatar body"
          className={cn(
            config.body,
            'object-contain -mt-2',
            'image-rendering-pixelated'
          )}
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <div className={cn(
          config.body,
          'bg-muted rounded flex items-center justify-center text-muted-foreground text-xs -mt-2'
        )}>
          ?
        </div>
      )}
    </div>
  );
}

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface Sprite {
  id: string;
  name: string;
  image_url: string;
}

interface SpriteSelectorProps {
  title: string;
  sprites: Sprite[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SpriteSelector({ title, sprites, selectedId, onSelect }: SpriteSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {sprites.map((sprite) => {
          const isSelected = sprite.id === selectedId;
          return (
            <button
              key={sprite.id}
              onClick={() => onSelect(sprite.id)}
              className={cn(
                'relative p-2 rounded-lg border-2 transition-all duration-200',
                'hover:scale-105 hover:border-primary/50',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card'
              )}
            >
              <img
                src={sprite.image_url}
                alt={sprite.name}
                className="w-full aspect-square object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
              <span className="block mt-1 text-xs text-center text-muted-foreground truncate">
                {sprite.name}
              </span>
              {isSelected && (
                <div className="absolute top-1 right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

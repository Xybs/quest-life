import React from 'react';
import { useAvatar } from '@/hooks/useAvatar';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Shirt, Sparkles, Image } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Avatar options (all default for now)
const BODY_OPTIONS = [
  { value: 'default', label: 'Padrão', emoji: '🧑' },
  { value: 'warrior', label: 'Guerreiro', emoji: '⚔️' },
  { value: 'mage', label: 'Mago', emoji: '🧙' },
  { value: 'rogue', label: 'Ladino', emoji: '🗡️' },
];

const OUTFIT_OPTIONS = [
  { value: 'default', label: 'Básico', emoji: '👕' },
  { value: 'armor', label: 'Armadura', emoji: '🛡️' },
  { value: 'robe', label: 'Manto', emoji: '🧥' },
  { value: 'leather', label: 'Couro', emoji: '🦺' },
];

const ACCESSORY_OPTIONS = [
  { value: 'none', label: 'Nenhum', emoji: '➖' },
  { value: 'crown', label: 'Coroa', emoji: '👑' },
  { value: 'glasses', label: 'Óculos', emoji: '👓' },
  { value: 'hat', label: 'Chapéu', emoji: '🎩' },
];

const BACKGROUND_OPTIONS = [
  { value: 'default', label: 'Padrão', emoji: '🌌' },
  { value: 'forest', label: 'Floresta', emoji: '🌲' },
  { value: 'castle', label: 'Castelo', emoji: '🏰' },
  { value: 'mountain', label: 'Montanha', emoji: '⛰️' },
];

// Avatar preview component
const AvatarPreview: React.FC<{ body: string; outfit: string; accessory: string; background: string }> = ({
  body, outfit, accessory, background
}) => {
  const bodyEmoji = BODY_OPTIONS.find(b => b.value === body)?.emoji || '🧑';
  const outfitEmoji = OUTFIT_OPTIONS.find(o => o.value === outfit)?.emoji || '👕';
  const accessoryEmoji = accessory !== 'none' ? ACCESSORY_OPTIONS.find(a => a.value === accessory)?.emoji : null;
  
  const bgColors: Record<string, string> = {
    default: 'from-indigo-900 to-purple-900',
    forest: 'from-green-900 to-emerald-900',
    castle: 'from-gray-800 to-slate-900',
    mountain: 'from-blue-900 to-cyan-900',
  };

  return (
    <div className={`relative w-32 h-32 rounded-xl bg-gradient-to-br ${bgColors[background] || bgColors.default} flex items-center justify-center shadow-lg`}>
      <div className="relative">
        <span className="text-5xl">{bodyEmoji}</span>
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-2xl">{outfitEmoji}</span>
        {accessoryEmoji && (
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-xl">{accessoryEmoji}</span>
        )}
      </div>
    </div>
  );
};

interface AvatarCustomizerProps {
  compact?: boolean;
}

const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({ compact = false }) => {
  const { avatar, loading, updateAvatar } = useAvatar();

  if (loading) {
    return (
      <div className="glass-card p-6">
        <Skeleton className="h-6 w-32 mb-4" />
        <div className="flex gap-6">
          <Skeleton className="w-32 h-32 rounded-xl" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const selectors = [
    { key: 'body' as const, icon: User, label: 'Corpo', options: BODY_OPTIONS },
    { key: 'outfit' as const, icon: Shirt, label: 'Roupa', options: OUTFIT_OPTIONS },
    { key: 'accessory' as const, icon: Sparkles, label: 'Acessório', options: ACCESSORY_OPTIONS },
    { key: 'background' as const, icon: Image, label: 'Fundo', options: BACKGROUND_OPTIONS },
  ];

  if (compact) {
    return (
      <div className="flex items-center gap-4">
        <AvatarPreview
          body={avatar.body}
          outfit={avatar.outfit}
          accessory={avatar.accessory}
          background={avatar.background}
        />
        <div className="text-sm text-muted-foreground">
          <p>Personalize seu avatar</p>
          <Button variant="link" className="px-0 h-auto" onClick={() => window.location.href = '/perfil'}>
            Editar →
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        🎭 Seu Avatar
      </h3>
      
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex justify-center">
          <AvatarPreview
            body={avatar.body}
            outfit={avatar.outfit}
            accessory={avatar.accessory}
            background={avatar.background}
          />
        </div>
        
        <div className="flex-1 grid grid-cols-2 gap-4">
          {selectors.map((selector) => (
            <div key={selector.key} className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <selector.icon className="h-4 w-4" />
                {selector.label}
              </label>
              <Select
                value={avatar[selector.key]}
                onValueChange={(value) => updateAvatar({ [selector.key]: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {selector.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <span className="flex items-center gap-2">
                        <span>{option.emoji}</span>
                        <span>{option.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AvatarCustomizer;

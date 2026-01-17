import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAvatar } from '@/hooks/useAvatar';
import Navigation from '@/components/Navigation';
import PixelAvatar from '@/components/PixelAvatar';
import PixelAvatarRPG from '@/components/PixelAvatarRPG';
import PixelAvatarFF from '@/components/PixelAvatarFF';
import ColorPicker from '@/components/ColorPicker';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Save, Sword, Shield, Heart, Lock } from 'lucide-react';
import { CharacterClass, CHARACTER_CLASSES } from '@/types/database';

const Character: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { avatar, characterClass, loading, saving, updateAvatar, updateClass } = useAvatar();

  // Local state for form
  const [localAvatar, setLocalAvatar] = useState({
    body_color: '#c68642',
    shirt_color: '#3b82f6',
    pants_color: '#1f2937',
    shorts: false,
    shoes_color: '#111827',
    background_color: '#0ea5e9',
  });
  const [localClass, setLocalClass] = useState<CharacterClass>('Dano');
  const [hasChanges, setHasChanges] = useState(false);

  // Sync local state with fetched data
  useEffect(() => {
    if (avatar) {
      setLocalAvatar({
        body_color: avatar.body_color,
        shirt_color: avatar.shirt_color,
        pants_color: avatar.pants_color,
        shorts: avatar.shorts,
        shoes_color: avatar.shoes_color,
        background_color: avatar.background_color,
      });
    }
  }, [avatar]);

  useEffect(() => {
    setLocalClass(characterClass);
  }, [characterClass]);

  // Track changes
  useEffect(() => {
    const avatarChanged = avatar && (
      localAvatar.body_color !== avatar.body_color ||
      localAvatar.shirt_color !== avatar.shirt_color ||
      localAvatar.pants_color !== avatar.pants_color ||
      localAvatar.shorts !== avatar.shorts ||
      localAvatar.shoes_color !== avatar.shoes_color ||
      localAvatar.background_color !== avatar.background_color
    );
    const classChanged = localClass !== characterClass;
    setHasChanges(avatarChanged || classChanged);
  }, [localAvatar, localClass, avatar, characterClass]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleSave = async () => {
    let success = true;
    
    if (localClass !== characterClass) {
      success = await updateClass(localClass);
    }
    
    const avatarChanged = avatar && (
      localAvatar.body_color !== avatar.body_color ||
      localAvatar.shirt_color !== avatar.shirt_color ||
      localAvatar.pants_color !== avatar.pants_color ||
      localAvatar.shorts !== avatar.shorts ||
      localAvatar.shoes_color !== avatar.shoes_color ||
      localAvatar.background_color !== avatar.background_color
    );

    if (avatarChanged) {
      success = await updateAvatar(localAvatar);
    }

    if (success) {
      setHasChanges(false);
    }
  };

  const classIcons: Record<CharacterClass, React.ReactNode> = {
    'Healer': <Heart className="h-5 w-5" />,
    'Tank': <Shield className="h-5 w-5" />,
    'Dano': <Sword className="h-5 w-5" />,
  };

  return (
    <div className="min-h-screen pb-8">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-28 md:pt-24">
        {/* Header */}
        <div className="mb-8 fade-in-up">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            🎮 Personagem
          </h1>
          <p className="text-muted-foreground">
            Personalize seu avatar estilo pixel art
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Avatar Preview */}
            <div className="fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="glass-card p-6 sticky top-24">
                <h2 className="text-lg font-semibold mb-4">Comparação de Estilos</h2>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {/* Current Style */}
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">Minecraft</p>
                    <PixelAvatar
                      bodyColor={localAvatar.body_color}
                      shirtColor={localAvatar.shirt_color}
                      pantsColor={localAvatar.pants_color}
                      shorts={localAvatar.shorts}
                      shoesColor={localAvatar.shoes_color}
                      backgroundColor={localAvatar.background_color}
                      size="md"
                      className="shadow-lg mx-auto"
                    />
                  </div>

                  {/* RPG Style */}
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">RPG 16-bit</p>
                    <PixelAvatarRPG
                      bodyColor={localAvatar.body_color}
                      shirtColor={localAvatar.shirt_color}
                      pantsColor={localAvatar.pants_color}
                      shorts={localAvatar.shorts}
                      shoesColor={localAvatar.shoes_color}
                      backgroundColor={localAvatar.background_color}
                      size="md"
                      className="shadow-lg mx-auto"
                    />
                  </div>

                  {/* FF1 Style */}
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">Final Fantasy</p>
                    <PixelAvatarFF
                      bodyColor={localAvatar.body_color}
                      shirtColor={localAvatar.shirt_color}
                      pantsColor={localAvatar.pants_color}
                      shorts={localAvatar.shorts}
                      shoesColor={localAvatar.shoes_color}
                      backgroundColor={localAvatar.background_color}
                      size="lg"
                      className="shadow-lg mx-auto"
                    />
                  </div>
                </div>

                {/* Character Info */}
                <div className="text-center">
                  <p className="text-xl font-bold">{profile?.name}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <span className="text-2xl">{CHARACTER_CLASSES[localClass].emoji}</span>
                    <span className="text-lg text-muted-foreground">
                      {CHARACTER_CLASSES[localClass].name}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Nível {profile?.level}
                  </p>
                </div>
              </div>
            </div>

            {/* Customization Controls */}
            <div className="space-y-6 fade-in-up" style={{ animationDelay: '0.2s' }}>
              {/* Character Class */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Classe do Personagem</h3>
                <RadioGroup
                  value={localClass}
                  onValueChange={(value) => setLocalClass(value as CharacterClass)}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {(Object.keys(CHARACTER_CLASSES) as CharacterClass[]).map((cls) => (
                    <Label
                      key={cls}
                      htmlFor={cls}
                      className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        localClass === cls
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <RadioGroupItem value={cls} id={cls} className="sr-only" />
                      <div className={`p-2 rounded-lg ${
                        localClass === cls ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                      }`}>
                        {classIcons[cls]}
                      </div>
                      <div>
                        <p className="font-medium">{CHARACTER_CLASSES[cls].name}</p>
                        <p className="text-xs text-muted-foreground">
                          {CHARACTER_CLASSES[cls].description}
                        </p>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Colors */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Cores do Avatar</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <ColorPicker
                    label="Cor do Corpo"
                    value={localAvatar.body_color}
                    onChange={(color) => setLocalAvatar(prev => ({ ...prev, body_color: color }))}
                  />
                  <ColorPicker
                    label="Camiseta"
                    value={localAvatar.shirt_color}
                    onChange={(color) => setLocalAvatar(prev => ({ ...prev, shirt_color: color }))}
                  />
                  <ColorPicker
                    label="Calça / Bermuda"
                    value={localAvatar.pants_color}
                    onChange={(color) => setLocalAvatar(prev => ({ ...prev, pants_color: color }))}
                  />
                  <ColorPicker
                    label="Calçados"
                    value={localAvatar.shoes_color}
                    onChange={(color) => setLocalAvatar(prev => ({ ...prev, shoes_color: color }))}
                  />
                  <ColorPicker
                    label="Fundo"
                    value={localAvatar.background_color}
                    onChange={(color) => setLocalAvatar(prev => ({ ...prev, background_color: color }))}
                  />
                  
                  {/* Shorts toggle */}
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <Label htmlFor="shorts" className="text-sm font-medium cursor-pointer">
                      Usar Bermuda
                    </Label>
                    <Switch
                      id="shorts"
                      checked={localAvatar.shorts}
                      onCheckedChange={(checked) => setLocalAvatar(prev => ({ ...prev, shorts: checked }))}
                    />
                  </div>
                </div>
              </div>

              {/* Weapons (Coming Soon) */}
              <div className="glass-card p-6 opacity-60">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold">Arma</h3>
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Em breve
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Em breve você poderá equipar armas únicas para seu personagem!
                </p>
              </div>

              {/* Save Button */}
              <Button
                onClick={handleSave}
                disabled={!hasChanges || saving}
                className="w-full btn-hero"
                size="lg"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Character;

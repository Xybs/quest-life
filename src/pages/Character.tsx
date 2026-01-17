import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAvatar } from '@/hooks/useAvatar';
import Navigation from '@/components/Navigation';
import PixelAvatarLayered, {
  SKIN_PALETTES,
  TOP_PALETTES,
  BOTTOM_PALETTES,
  BOOTS_PALETTES,
  HAIR_OPTIONS,
  HAIR_COLORS,
} from '@/components/PixelAvatarLayered';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Save, Sword, Shield, Heart, Lock, User, Shirt, Palette } from 'lucide-react';
import { CharacterClass, CHARACTER_CLASSES, AvatarGender } from '@/types/database';

const Character: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { avatar, characterClass, loading, saving, updateAvatar, updateClass } = useAvatar();

  // Local state for form
  const [localAvatar, setLocalAvatar] = useState({
    gender: 'Masculino' as AvatarGender,
    base_id: 'base_m_01',
    hair_id: 'hair_m_01',
    top_id: 'top_01',
    bottom_id: 'pants_01',
    boots_id: 'boots_01',
    palette_skin: 'skin_01',
    palette_top: 'top_pal_01',
    palette_bottom: 'bottom_pal_01',
    palette_boots: 'boots_pal_01',
    background_color: '#0ea5e9',
  });
  const [hairColor, setHairColor] = useState('#4a3728');
  const [localClass, setLocalClass] = useState<CharacterClass>('Dano');
  const [hasChanges, setHasChanges] = useState(false);

  // Sync local state with fetched data
  useEffect(() => {
    if (avatar) {
      setLocalAvatar({
        gender: avatar.gender || 'Masculino',
        base_id: avatar.base_id || 'base_m_01',
        hair_id: avatar.hair_id || 'hair_m_01',
        top_id: avatar.top_id || 'top_01',
        bottom_id: avatar.bottom_id || 'pants_01',
        boots_id: avatar.boots_id || 'boots_01',
        palette_skin: avatar.palette_skin || 'skin_01',
        palette_top: avatar.palette_top || 'top_pal_01',
        palette_bottom: avatar.palette_bottom || 'bottom_pal_01',
        palette_boots: avatar.palette_boots || 'boots_pal_01',
        background_color: avatar.background_color || '#0ea5e9',
      });
    }
  }, [avatar]);

  useEffect(() => {
    setLocalClass(characterClass);
  }, [characterClass]);

  // Track changes
  useEffect(() => {
    const avatarChanged = avatar && (
      localAvatar.gender !== avatar.gender ||
      localAvatar.hair_id !== avatar.hair_id ||
      localAvatar.bottom_id !== avatar.bottom_id ||
      localAvatar.palette_skin !== avatar.palette_skin ||
      localAvatar.palette_top !== avatar.palette_top ||
      localAvatar.palette_bottom !== avatar.palette_bottom ||
      localAvatar.palette_boots !== avatar.palette_boots ||
      localAvatar.background_color !== avatar.background_color
    );
    const classChanged = localClass !== characterClass;
    setHasChanges(!!avatarChanged || classChanged);
  }, [localAvatar, localClass, avatar, characterClass, hairColor]);

  // Handle gender change - auto-update base and hair
  const handleGenderChange = (newGender: AvatarGender) => {
    const baseId = newGender === 'Masculino' ? 'base_m_01' : 'base_f_01';
    const hairId = newGender === 'Masculino' ? 'hair_m_01' : 'hair_f_01';
    setLocalAvatar(prev => ({
      ...prev,
      gender: newGender,
      base_id: baseId,
      hair_id: hairId,
    }));
  };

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
    
    // Update avatar with new fields
    success = await updateAvatar({
      ...localAvatar,
      shorts: localAvatar.bottom_id === 'shorts_01',
    });

    if (success) {
      setHasChanges(false);
    }
  };

  const classIcons: Record<CharacterClass, React.ReactNode> = {
    'Healer': <Heart className="h-5 w-5" />,
    'Tank': <Shield className="h-5 w-5" />,
    'Dano': <Sword className="h-5 w-5" />,
  };

  const backgroundColors = [
    { id: 'bg_sky', color: '#0ea5e9', name: 'Céu' },
    { id: 'bg_forest', color: '#166534', name: 'Floresta' },
    { id: 'bg_sunset', color: '#f97316', name: 'Pôr do Sol' },
    { id: 'bg_night', color: '#1e1b4b', name: 'Noite' },
    { id: 'bg_desert', color: '#d97706', name: 'Deserto' },
    { id: 'bg_castle', color: '#6b7280', name: 'Castelo' },
  ];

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
            Personalize seu avatar estilo Final Fantasy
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
                <h2 className="text-lg font-semibold mb-4">Preview</h2>
                
                <div className="flex justify-center mb-6">
                  <PixelAvatarLayered
                    gender={localAvatar.gender}
                    baseId={localAvatar.base_id}
                    hairId={localAvatar.hair_id}
                    topId={localAvatar.top_id}
                    bottomId={localAvatar.bottom_id}
                    bootsId={localAvatar.boots_id}
                    paletteSkin={localAvatar.palette_skin}
                    paletteTop={localAvatar.palette_top}
                    paletteBottom={localAvatar.palette_bottom}
                    paletteBoots={localAvatar.palette_boots}
                    hairColor={hairColor}
                    backgroundColor={localAvatar.background_color}
                    size="xl"
                    className="shadow-2xl"
                  />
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
              {/* Gender Selection */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Gênero</h3>
                </div>
                <RadioGroup
                  value={localAvatar.gender}
                  onValueChange={(v) => handleGenderChange(v as AvatarGender)}
                  className="grid grid-cols-2 gap-3"
                >
                  {(['Masculino', 'Feminino'] as AvatarGender[]).map((gender) => (
                    <Label
                      key={gender}
                      htmlFor={gender}
                      className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        localAvatar.gender === gender
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <RadioGroupItem value={gender} id={gender} className="sr-only" />
                      <span className="text-2xl">{gender === 'Masculino' ? '👨' : '👩'}</span>
                      <span className="font-medium">{gender}</span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Character Class */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Sword className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Classe</h3>
                </div>
                <RadioGroup
                  value={localClass}
                  onValueChange={(value) => setLocalClass(value as CharacterClass)}
                  className="grid grid-cols-3 gap-3"
                >
                  {(Object.keys(CHARACTER_CLASSES) as CharacterClass[]).map((cls) => (
                    <Label
                      key={cls}
                      htmlFor={`class-${cls}`}
                      className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        localClass === cls
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <RadioGroupItem value={cls} id={`class-${cls}`} className="sr-only" />
                      <div className={`p-2 rounded-lg ${
                        localClass === cls ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                      }`}>
                        {classIcons[cls]}
                      </div>
                      <span className="text-sm font-medium">{CHARACTER_CLASSES[cls].name}</span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Hair Style & Color */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Cabelo</h3>
                </div>
                
                <Label className="text-sm text-muted-foreground mb-2 block">Estilo</Label>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {HAIR_OPTIONS[localAvatar.gender].map((hair) => (
                    <button
                      key={hair.id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, hair_id: hair.id }))}
                      className={`p-3 rounded-lg border-2 text-sm transition-all ${
                        localAvatar.hair_id === hair.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {hair.name}
                    </button>
                  ))}
                </div>

                <Label className="text-sm text-muted-foreground mb-2 block">Cor</Label>
                <div className="grid grid-cols-6 gap-2">
                  {Object.entries(HAIR_COLORS).map(([id, { name, color }]) => (
                    <button
                      key={id}
                      onClick={() => setHairColor(color)}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all ${
                        hairColor === color ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Skin Tone */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Pele</h3>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(SKIN_PALETTES).map(([id, { name, colors }]) => (
                    <button
                      key={id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, palette_skin: id }))}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all flex items-center justify-center ${
                        localAvatar.palette_skin === id ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: colors.base }}
                    >
                      {localAvatar.palette_skin === id && <span className="text-white drop-shadow">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Top/Shirt */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shirt className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Camiseta</h3>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {Object.entries(TOP_PALETTES).map(([id, { name, colors }]) => (
                    <button
                      key={id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, palette_top: id }))}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all ${
                        localAvatar.palette_top === id ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: colors.base }}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom (Pants/Shorts) */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold">Calça / Bermuda</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    onClick={() => setLocalAvatar(prev => ({ ...prev, bottom_id: 'pants_01' }))}
                    className={`p-3 rounded-lg border-2 text-sm transition-all ${
                      localAvatar.bottom_id === 'pants_01'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    👖 Calça
                  </button>
                  <button
                    onClick={() => setLocalAvatar(prev => ({ ...prev, bottom_id: 'shorts_01' }))}
                    className={`p-3 rounded-lg border-2 text-sm transition-all ${
                      localAvatar.bottom_id === 'shorts_01'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    🩳 Bermuda
                  </button>
                </div>

                <Label className="text-sm text-muted-foreground mb-2 block">Cor</Label>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(BOTTOM_PALETTES).map(([id, { name, colors }]) => (
                    <button
                      key={id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, palette_bottom: id }))}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all ${
                        localAvatar.palette_bottom === id ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: colors.base }}
                    />
                  ))}
                </div>
              </div>

              {/* Boots */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Calçados</h3>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(BOOTS_PALETTES).map(([id, { name, colors }]) => (
                    <button
                      key={id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, palette_boots: id }))}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all ${
                        localAvatar.palette_boots === id ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: colors.base }}
                    />
                  ))}
                </div>
              </div>

              {/* Background */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Fundo</h3>
                <div className="grid grid-cols-6 gap-2">
                  {backgroundColors.map(({ id, color, name }) => (
                    <button
                      key={id}
                      onClick={() => setLocalAvatar(prev => ({ ...prev, background_color: color }))}
                      title={name}
                      className={`aspect-square rounded-lg border-2 transition-all ${
                        localAvatar.background_color === color ? 'border-primary scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Weapon (Coming Soon) */}
              <div className="glass-card p-6 opacity-60">
                <div className="flex items-center gap-2 mb-4">
                  <Sword className="h-5 w-5" />
                  <h3 className="text-lg font-semibold">Arma</h3>
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Em breve
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Em breve você poderá equipar armas únicas baseadas na sua classe!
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

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useAvatarFF, 
  Gender, 
  BASE_OPTIONS,
  BACKGROUND_COLORS,
  BaseOption
} from '@/hooks/useAvatarFF';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/Navigation';
import { LayeredAvatar } from '@/components/LayeredAvatar';
import { AttributesSection } from '@/components/AttributesSection';
import { Save, ArrowLeft, User, Lock, Shield, Sword, Heart } from 'lucide-react';
import { CharacterClass, CHARACTER_CLASSES } from '@/types/database';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useBase } from '@/hooks/useBase';

const CLASS_ICONS: Record<CharacterClass, React.ReactNode> = {
  'Dano': <Sword className="w-5 h-5" />,
  'Tank': <Shield className="w-5 h-5" />,
  'Healer': <Heart className="w-5 h-5" />,
};

const CLASS_COLORS: Record<CharacterClass, string> = {
  'Dano': 'border-red-500 bg-red-500/10 text-red-700',
  'Tank': 'border-blue-500 bg-blue-500/10 text-blue-700',
  'Healer': 'border-green-500 bg-green-500/10 text-green-700',
};

export default function Avatar() {
  const navigate = useNavigate();
  const { user, loading: authLoading, profile, refreshProfile } = useAuth();
  const { avatar, isLoading, saveAvatar, switchGender } = useAvatarFF();
  const { attributes, isLoading: attributesLoading } = useBase();

  // Bust cache for sprites when files are replaced (same filename)
  const [spriteCacheKey] = useState(() => Date.now());
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('Dano');
  const [isSavingClass, setIsSavingClass] = useState(false);

  // Local state for editing
  const [formData, setFormData] = useState({
    gender: 'Masculino' as Gender,
    base_id: 'base_m_01',
    hair_id: 'hair_m_01',
    hair_color: 'hair_pal_01',
    top_id: 'top_01',
    bottom_id: 'pants_01',
    boots_id: 'boots_01',
    palette_skin: 'skin_02',
    palette_top: 'top_pal_01',
    palette_bottom: 'bottom_pal_01',
    palette_boots: 'boots_pal_01',
    background_color: '#0ea5e9',
    accessory_id: null as string | null,
    weapon_id: null as string | null,
  });
  
  // Initialize class from profile
  useEffect(() => {
    if (profile?.class) {
      setSelectedClass(profile.class as CharacterClass);
    }
  }, [profile]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Initialize form from avatar data
  useEffect(() => {
    if (avatar && 'user_id' in avatar) {
      setFormData({
        gender: avatar.gender as Gender,
        base_id: avatar.base_id,
        hair_id: avatar.hair_id,
        hair_color: avatar.hair_color || 'hair_pal_01',
        top_id: avatar.top_id,
        bottom_id: avatar.bottom_id,
        boots_id: avatar.boots_id,
        palette_skin: avatar.palette_skin,
        palette_top: avatar.palette_top,
        palette_bottom: avatar.palette_bottom,
        palette_boots: avatar.palette_boots,
        background_color: avatar.background_color,
        accessory_id: avatar.accessory_id,
        weapon_id: avatar.weapon_id,
      });
    }
  }, [avatar]);

  const handleGenderChange = (newGender: Gender) => {
    const genderUpdates = switchGender(newGender);
    
    setFormData((prev) => ({
      ...prev,
      gender: newGender,
      base_id: genderUpdates.base_id,
      hair_id: genderUpdates.hair_id,
    }));
  };

  const handleSave = async () => {
    // Save avatar
    saveAvatar.mutate(formData);
    
    // Save class if changed
    if (profile && selectedClass !== profile.class) {
      // Check if class change is allowed (7 days cooldown)
      if (profile.class_changed_at) {
        const changedAt = new Date(profile.class_changed_at);
        const unlockAt = new Date(changedAt);
        unlockAt.setDate(unlockAt.getDate() + 7);
        
        if (new Date() < unlockAt) {
          const daysLeft = Math.ceil((unlockAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          toast.error(`Troca de classe bloqueada por mais ${daysLeft} dia${daysLeft !== 1 ? 's' : ''}`);
          return;
        }
      }
      
      setIsSavingClass(true);
      try {
        // If changing TO Tank class, activate shield if not recently used
        const updateData: { 
          class: string; 
          shield_active?: boolean; 
          class_changed_at: string;
        } = { 
          class: selectedClass,
          class_changed_at: new Date().toISOString(),
        };
        
        if (selectedClass === 'Tank') {
          // Activate shield for new Tank if not recently used (within 5 days)
          const fiveDaysAgo = new Date();
          fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
          const shieldUsedRecently = profile.shield_used_at && new Date(profile.shield_used_at) > fiveDaysAgo;
          
          if (!shieldUsedRecently) {
            updateData.shield_active = true;
          }
        } else {
          // If changing FROM Tank to another class, deactivate shield
          updateData.shield_active = false;
        }
        
        const { error } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('id', user?.id);
        
        if (error) throw error;
        await refreshProfile();
        toast.success('Classe atualizada!');
      } catch (error) {
        toast.error('Erro ao salvar classe');
      } finally {
        setIsSavingClass(false);
      }
    }
  };
  
  const handleHeal = async () => {
    if (!profile || profile.class !== 'Healer') return;
    
    try {
      const { data, error } = await supabase.rpc('use_healer_ability');
      
      if (error) throw error;
      
      const result = data as { success: boolean; error?: string; new_hp?: number } | null;
      
      if (result?.success) {
        await refreshProfile();
        toast.success(`+5 HP restaurados! (${result.new_hp}/50)`);
      } else {
        toast.error(result?.error || 'Erro ao usar habilidade');
      }
    } catch (error) {
      toast.error('Erro ao usar cura');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-44 w-full max-w-md mx-auto" />
            <Skeleton className="h-32 w-full" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8 pt-28 md:pt-24 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Personagem</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Preview Card */}
          <Card className="lg:sticky lg:top-6 h-fit">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Prévia
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center py-6">
              <LayeredAvatar
                gender={formData.gender}
                baseId={formData.base_id}
                hairId={formData.hair_id}
                hairColor={formData.hair_color}
                topId={formData.top_id}
                bottomId={formData.bottom_id}
                bootsId={formData.boots_id}
                skinTone={formData.palette_skin}
                topColor={formData.palette_top}
                bottomColor={formData.palette_bottom}
                bootsColor={formData.palette_boots}
                accessoryId={formData.accessory_id}
                weaponId={formData.weapon_id}
                backgroundColor={formData.background_color}
                size="xl"
                cacheKey={spriteCacheKey}
              />
            </CardContent>
            
            {/* HP Bar */}
            {profile && (
              <div className="px-6 pb-6">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="flex items-center gap-1 text-red-500 font-medium">
                    <Heart className="w-4 h-4" /> Vida
                  </span>
                  <span className="text-muted-foreground">{profile.hp ?? 50}/50</span>
                </div>
                <Progress 
                  value={((profile.hp ?? 50) / 50) * 100} 
                  className="h-3 bg-red-500/20 [&>div]:bg-red-500"
                />
                
                {/* Healer ability button */}
                {profile.class === 'Healer' && (profile.hp ?? 50) < 50 && (() => {
                  // Compare dates properly considering timezone
                  const today = new Date();
                  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
                  const alreadyHealedToday = profile.last_heal_at === todayStr;
                  
                  return (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full mt-3 border-green-500 text-green-600 hover:bg-green-500/10"
                      onClick={handleHeal}
                      disabled={alreadyHealedToday}
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      {alreadyHealedToday ? 'Já curou hoje' : 'Curar +5 HP'}
                    </Button>
                  );
                })()}
                
                {/* Tank shield status */}
                {profile.class === 'Tank' && (() => {
                  const shieldActive = profile.shield_active;
                  let rechargeInfo = '';
                  
                  if (!shieldActive && profile.shield_used_at) {
                    const usedAt = new Date(profile.shield_used_at);
                    const rechargeAt = new Date(usedAt);
                    rechargeAt.setDate(rechargeAt.getDate() + 5);
                    const daysLeft = Math.max(0, Math.ceil((rechargeAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                    rechargeInfo = daysLeft > 0 ? ` (${daysLeft} dias)` : '';
                  }
                  
                  return (
                    <div className="mt-3 flex items-center gap-2 text-sm">
                      <Shield className={`w-4 h-4 ${shieldActive ? 'text-blue-500' : 'text-muted-foreground'}`} />
                      <span className={shieldActive ? 'text-blue-500' : 'text-muted-foreground'}>
                        Escudo: {shieldActive ? 'Ativo ✓' : `Recarregando${rechargeInfo}`}
                      </span>
                    </div>
                  );
                })()}
              </div>
            )}
          </Card>

          {/* Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gender */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Gênero</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  {(['Masculino', 'Feminino'] as Gender[]).map((g) => (
                    <Button
                      key={g}
                      variant={formData.gender === g ? 'default' : 'outline'}
                      onClick={() => handleGenderChange(g)}
                      className="flex-1"
                    >
                      {g}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Character Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <User className="w-4 h-4" />
                  Personagem
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 flex-wrap">
                  {BASE_OPTIONS[formData.gender].map((char: BaseOption) => {
                    const isLocked = char.requiredLevel && (profile?.level ?? 1) < char.requiredLevel;
                    const isSelected = formData.base_id === char.id;
                    
                    return (
                      <button
                        key={char.id}
                        onClick={() => !isLocked && setFormData((prev) => ({ ...prev, base_id: char.id }))}
                        disabled={isLocked}
                        className={`flex flex-col items-center p-2 rounded-lg border-4 transition-all relative ${
                          isSelected
                            ? 'border-primary bg-primary/10'
                            : isLocked
                              ? 'border-transparent bg-muted/30 opacity-60 cursor-not-allowed'
                              : 'border-transparent hover:border-muted-foreground bg-muted/50'
                        }`}
                      >
                        <div 
                          className="w-20 h-20 rounded overflow-hidden relative"
                          style={{ backgroundColor: formData.background_color }}
                        >
                          <img
                            src={`/avatars/base/${char.id}.png?v=${spriteCacheKey}`}
                            alt={char.name}
                            className={`w-full h-full object-contain ${isLocked ? 'grayscale' : ''}`}
                            style={{ imageRendering: 'pixelated' }}
                          />
                          {isLocked && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <Lock className="w-6 h-6 text-white" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs mt-1 font-medium">{char.name}</span>
                        {char.requiredLevel && (
                          <Badge variant={isLocked ? 'secondary' : 'default'} className="text-[10px] mt-1 px-1 py-0">
                            Nv. {char.requiredLevel}
                          </Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Background */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Fundo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 flex-wrap">
                  {BACKGROUND_COLORS.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setFormData((prev) => ({ ...prev, background_color: bg.color }))}
                      className={`w-12 h-12 rounded-lg border-4 transition-all ${
                        formData.background_color === bg.color
                          ? 'border-primary scale-110'
                          : 'border-transparent hover:border-muted-foreground'
                      }`}
                      style={{ backgroundColor: bg.color }}
                      title={bg.name}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Class Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sword className="w-4 h-4" />
                  Classe
                </CardTitle>
                {/* Class change cooldown info */}
                {profile?.class_changed_at && (() => {
                  const changedAt = new Date(profile.class_changed_at);
                  const unlockAt = new Date(changedAt);
                  unlockAt.setDate(unlockAt.getDate() + 7);
                  const now = new Date();
                  const daysLeft = Math.max(0, Math.ceil((unlockAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
                  
                  if (daysLeft > 0) {
                    return (
                      <p className="text-xs text-amber-500 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Troca bloqueada por {daysLeft} dia{daysLeft !== 1 ? 's' : ''}
                      </p>
                    );
                  }
                  return null;
                })()}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(CHARACTER_CLASSES) as CharacterClass[]).map((cls) => {
                    const classInfo = CHARACTER_CLASSES[cls];
                    const isSelected = selectedClass === cls;
                    const isCurrentClass = profile?.class === cls;
                    
                    // Check if class change is locked (7 days cooldown)
                    let isLocked = false;
                    if (profile?.class_changed_at && !isCurrentClass) {
                      const changedAt = new Date(profile.class_changed_at);
                      const unlockAt = new Date(changedAt);
                      unlockAt.setDate(unlockAt.getDate() + 7);
                      isLocked = new Date() < unlockAt;
                    }
                    
                    return (
                      <button
                        key={cls}
                        onClick={() => !isLocked && setSelectedClass(cls)}
                        disabled={isLocked}
                        className={`p-4 rounded-lg border-2 transition-all text-left relative ${
                          isSelected
                            ? CLASS_COLORS[cls]
                            : isLocked
                              ? 'border-muted bg-muted/20 opacity-50 cursor-not-allowed'
                              : 'border-muted bg-muted/30 hover:border-muted-foreground'
                        }`}
                      >
                        {isLocked && (
                          <div className="absolute top-2 right-2">
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex items-center gap-2 mb-2">
                          {CLASS_ICONS[cls]}
                          <span className="font-medium">{classInfo.name}</span>
                          <span>{classInfo.emoji}</span>
                        </div>
                        <p className="text-xs opacity-80">{classInfo.bonus}</p>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Attributes Section */}
            <AttributesSection attributes={attributes} isLoading={attributesLoading} />

            {/* Coming Soon sections */}
            <Card className="opacity-60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lock className="w-4 h-4" />
                  Roupas & Cabelo
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                    Em breve
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Customização de cabelo, camisas, calças e calçados estará disponível em breve!
                </p>
              </CardContent>
            </Card>

            <Card className="opacity-60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lock className="w-4 h-4" />
                  Acessórios & Armas
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                    Em breve
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Capas, cintos, espadas, cajados e mais estarão disponíveis em breve!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Save Button */}
        <div className="sticky bottom-4 flex justify-center mt-6">
          <Button
            size="lg"
            onClick={handleSave}
            disabled={saveAvatar.isPending || isSavingClass}
            className="shadow-lg"
          >
            <Save className="w-5 h-5 mr-2" />
            {saveAvatar.isPending || isSavingClass ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </main>
    </div>
  );
}

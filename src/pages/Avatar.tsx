import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useAvatarFF, 
  Gender, 
  BASE_OPTIONS,
  SKIN_PALETTES,
  BACKGROUND_COLORS 
} from '@/hooks/useAvatarFF';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Navigation from '@/components/Navigation';
import { LayeredAvatar } from '@/components/LayeredAvatar';
import { Save, ArrowLeft, User, Palette, Lock } from 'lucide-react';

export default function Avatar() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { avatar, isLoading, saveAvatar, switchGender } = useAvatarFF();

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

  const handleSave = () => {
    saveAvatar.mutate(formData);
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
      <main className="container mx-auto px-4 py-8 max-w-4xl">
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
              />
            </CardContent>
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
                  {BASE_OPTIONS[formData.gender].map((char) => (
                    <button
                      key={char.id}
                      onClick={() => setFormData((prev) => ({ ...prev, base_id: char.id }))}
                      className={`flex flex-col items-center p-2 rounded-lg border-4 transition-all ${
                        formData.base_id === char.id
                          ? 'border-primary bg-primary/10'
                          : 'border-transparent hover:border-muted-foreground bg-muted/50'
                      }`}
                    >
                      <div 
                        className="w-20 h-20 rounded overflow-hidden"
                        style={{ backgroundColor: formData.background_color }}
                      >
                        <img
                          src={`/avatars/base/${char.id}.png`}
                          alt={char.name}
                          className="w-full h-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                        />
                      </div>
                      <span className="text-xs mt-1 font-medium">{char.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Skin Tone */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Palette className="w-4 h-4" />
                  Tom de Pele
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 flex-wrap">
                  {SKIN_PALETTES.map((skin) => (
                    <button
                      key={skin.id}
                      onClick={() => setFormData((prev) => ({ ...prev, palette_skin: skin.id }))}
                      className={`w-12 h-12 rounded-full border-4 transition-all ${
                        formData.palette_skin === skin.id
                          ? 'border-primary scale-110'
                          : 'border-transparent hover:border-muted-foreground'
                      }`}
                      style={{ backgroundColor: skin.color }}
                      title={skin.name}
                    />
                  ))}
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
            disabled={saveAvatar.isPending}
            className="shadow-lg"
          >
            <Save className="w-5 h-5 mr-2" />
            {saveAvatar.isPending ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </main>
    </div>
  );
}

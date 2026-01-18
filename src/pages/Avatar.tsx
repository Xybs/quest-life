import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAvatarFF, Gender, HAIR_OPTIONS, SKIN_PALETTES, TOP_OPTIONS, TOP_PALETTES, BOTTOM_PALETTES, BOOTS_OPTIONS, BOOTS_PALETTES, BACKGROUND_COLORS } from '@/hooks/useAvatarFF';
import { PixelAvatarFF } from '@/components/PixelAvatarFF';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import Navigation from '@/components/Navigation';
import { Save, ArrowLeft, Lock } from 'lucide-react';

export default function Avatar() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { avatar, isLoading, saveAvatar, switchGender } = useAvatarFF();

  // Local state for editing
  const [formData, setFormData] = useState({
    gender: 'Masculino' as Gender,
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
    shorts: false,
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
        top_id: avatar.top_id,
        bottom_id: avatar.bottom_id,
        boots_id: avatar.boots_id,
        palette_skin: avatar.palette_skin,
        palette_top: avatar.palette_top,
        palette_bottom: avatar.palette_bottom,
        palette_boots: avatar.palette_boots,
        background_color: avatar.background_color,
        shorts: avatar.shorts,
      });
    }
  }, [avatar]);

  const handleGenderChange = (newGender: Gender) => {
    const genderUpdates = switchGender(newGender);
    setFormData((prev) => ({
      ...prev,
      ...genderUpdates,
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

  const hairOptions = HAIR_OPTIONS[formData.gender];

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

        {/* Preview Card */}
        <Card className="mb-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-center text-lg">Pré-visualização</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-6">
            <PixelAvatarFF
              gender={formData.gender}
              baseId={formData.base_id}
              hairId={formData.hair_id}
              topId={formData.top_id}
              bottomId={formData.bottom_id}
              bootsId={formData.boots_id}
              paletteSkin={formData.palette_skin}
              paletteTop={formData.palette_top}
              paletteBottom={formData.palette_bottom}
              paletteBoots={formData.palette_boots}
              backgroundColor={formData.background_color}
              shorts={formData.shorts}
              size="xl"
            />
          </CardContent>
        </Card>

        {/* Customization Options */}
        <div className="space-y-6 mb-8">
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

          {/* Hair */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Cabelo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {hairOptions.map((hair) => (
                  <Button
                    key={hair.id}
                    variant={formData.hair_id === hair.id ? 'default' : 'outline'}
                    onClick={() => setFormData((prev) => ({ ...prev, hair_id: hair.id }))}
                    size="sm"
                  >
                    {hair.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Skin */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Pele</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {SKIN_PALETTES.map((skin) => (
                  <button
                    key={skin.id}
                    onClick={() => setFormData((prev) => ({ ...prev, palette_skin: skin.id }))}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      formData.palette_skin === skin.id
                        ? 'border-primary ring-2 ring-primary/50 scale-110'
                        : 'border-muted hover:border-primary/50'
                    }`}
                    style={{ backgroundColor: skin.color }}
                    title={skin.name}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Camiseta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {TOP_OPTIONS.map((top) => (
                  <Button
                    key={top.id}
                    variant={formData.top_id === top.id ? 'default' : 'outline'}
                    onClick={() => setFormData((prev) => ({ ...prev, top_id: top.id }))}
                    size="sm"
                  >
                    {top.name}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                {TOP_PALETTES.map((palette) => (
                  <button
                    key={palette.id}
                    onClick={() => setFormData((prev) => ({ ...prev, palette_top: palette.id }))}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.palette_top === palette.id
                        ? 'border-primary ring-2 ring-primary/50 scale-110'
                        : 'border-muted hover:border-primary/50'
                    }`}
                    style={{ backgroundColor: palette.color }}
                    title={palette.name}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Bottom */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Calça / Bermuda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Label htmlFor="shorts-toggle" className="text-sm">
                  Bermuda
                </Label>
                <Switch
                  id="shorts-toggle"
                  checked={formData.shorts}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, shorts: checked }))
                  }
                />
              </div>
              <div className="flex flex-wrap gap-3">
                {BOTTOM_PALETTES.map((palette) => (
                  <button
                    key={palette.id}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, palette_bottom: palette.id }))
                    }
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.palette_bottom === palette.id
                        ? 'border-primary ring-2 ring-primary/50 scale-110'
                        : 'border-muted hover:border-primary/50'
                    }`}
                    style={{ backgroundColor: palette.color }}
                    title={palette.name}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Boots */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Calçados</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {BOOTS_OPTIONS.map((boots) => (
                  <Button
                    key={boots.id}
                    variant={formData.boots_id === boots.id ? 'default' : 'outline'}
                    onClick={() => setFormData((prev) => ({ ...prev, boots_id: boots.id }))}
                    size="sm"
                  >
                    {boots.name}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                {BOOTS_PALETTES.map((palette) => (
                  <button
                    key={palette.id}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, palette_boots: palette.id }))
                    }
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.palette_boots === palette.id
                        ? 'border-primary ring-2 ring-primary/50 scale-110'
                        : 'border-muted hover:border-primary/50'
                    }`}
                    style={{ backgroundColor: palette.color }}
                    title={palette.name}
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
              <div className="flex flex-wrap gap-3">
                {BACKGROUND_COLORS.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, background_color: bg.color }))
                    }
                    className={`w-10 h-10 rounded-lg border-2 transition-all ${
                      formData.background_color === bg.color
                        ? 'border-primary ring-2 ring-primary/50 scale-110'
                        : 'border-muted hover:border-primary/50'
                    }`}
                    style={{ backgroundColor: bg.color }}
                    title={bg.name}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Weapon (Coming Soon) */}
          <Card className="opacity-60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Arma
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Em breve</p>
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="sticky bottom-4 flex justify-center">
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

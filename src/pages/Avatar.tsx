import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAvatarFF, Gender, BACKGROUND_COLORS } from '@/hooks/useAvatarFF';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Navigation from '@/components/Navigation';
import { Save, ArrowLeft, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type CharacterClass = 'Tank' | 'Healer' | 'DPS';

// Character options organized by type and gender
const CHARACTER_OPTIONS_BY_CLASS = {
  Tank: {
    Masculino: [
      { id: 'tank_m_01', name: 'Cavaleiro' },
      { id: 'tank_m_02', name: 'Paladino' },
      { id: 'char_m_01', name: 'Guerreiro' },
    ],
    Feminino: [
      { id: 'tank_f_01', name: 'Cavaleira' },
      { id: 'tank_f_02', name: 'Paladina' },
      { id: 'char_f_01', name: 'Guerreira' },
    ],
  },
  Healer: {
    Masculino: [
      { id: 'healer_m_01', name: 'Mago Branco' },
    ],
    Feminino: [
      { id: 'healer_f_01', name: 'Maga Branca' },
      { id: 'char_f_02', name: 'Maga Vermelha' },
    ],
  },
  DPS: {
    Masculino: [
      { id: 'dps_m_01', name: 'Mago Negro' },
      { id: 'dps_m_02', name: 'Ladino' },
      { id: 'char_m_02', name: 'Mago Arcano' },
    ],
    Feminino: [
      { id: 'dps_f_01', name: 'Maga Vermelha' },
      { id: 'dps_f_02', name: 'Ninja' },
    ],
  },
};

const CLASS_OPTIONS: { id: CharacterClass; name: string; description: string }[] = [
  { id: 'Tank', name: 'Tank', description: 'Alta defesa e resistência' },
  { id: 'Healer', name: 'Healer', description: 'Suporte e cura' },
  { id: 'DPS', name: 'DPS', description: 'Alto dano' },
];

export default function Avatar() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const { avatar, isLoading, saveAvatar, switchGender } = useAvatarFF();

  // Local state for editing
  const [formData, setFormData] = useState({
    gender: 'Masculino' as Gender,
    base_id: 'base_m_01',
    character_id: 'char_m_01',
    background_color: '#0ea5e9',
  });
  
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('DPS');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Initialize form from avatar data and profile
  useEffect(() => {
    if (avatar && 'user_id' in avatar) {
      setFormData({
        gender: avatar.gender as Gender,
        base_id: avatar.base_id,
        character_id: avatar.gender === 'Masculino' ? 'char_m_01' : 'char_f_01',
        background_color: avatar.background_color,
      });
    }
    if (profile?.class) {
      // Map the database class value to our CharacterClass type
      const classMap: Record<string, CharacterClass> = {
        'Dano': 'DPS',
        'Tank': 'Tank',
        'Healer': 'Healer',
        'DPS': 'DPS',
      };
      setSelectedClass(classMap[profile.class] || 'DPS');
    }
  }, [avatar, profile]);

  const handleGenderChange = (newGender: Gender) => {
    const genderUpdates = switchGender(newGender);
    const charOptions = CHARACTER_OPTIONS_BY_CLASS[selectedClass][newGender];
    setFormData((prev) => ({
      ...prev,
      gender: newGender,
      base_id: genderUpdates.base_id,
      character_id: charOptions[0]?.id || 'tank_m_01',
    }));
  };

  const handleClassChange = (newClass: CharacterClass) => {
    setSelectedClass(newClass);
    const charOptions = CHARACTER_OPTIONS_BY_CLASS[newClass][formData.gender];
    setFormData((prev) => ({
      ...prev,
      character_id: charOptions[0]?.id || 'tank_m_01',
    }));
  };

  const handleSave = async () => {
    // Save avatar
    saveAvatar.mutate({
      gender: formData.gender,
      base_id: formData.base_id,
      background_color: formData.background_color,
    });

    // Save class to profile
    if (user?.id) {
      const classMap: Record<CharacterClass, string> = {
        'DPS': 'Dano',
        'Tank': 'Tank',
        'Healer': 'Healer',
      };
      
      const { error } = await supabase
        .from('profiles')
        .update({ class: classMap[selectedClass] })
        .eq('id', user.id);

      if (error) {
        toast.error('Erro ao salvar classe');
      }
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

  const characterOptions = CHARACTER_OPTIONS_BY_CLASS[selectedClass][formData.gender];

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
            <div 
              className="relative rounded-lg overflow-hidden"
              style={{ 
                width: 192, 
                height: 192, 
                backgroundColor: formData.background_color 
              }}
            >
              <img
                src={`/avatars/${formData.character_id}.png`}
                alt="Avatar"
                className="absolute inset-0 w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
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

          {/* Character Image */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" />
                Personagem
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {characterOptions.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => setFormData((prev) => ({ 
                      ...prev, 
                      character_id: char.id,
                    }))}
                    className={`relative w-20 h-20 rounded-lg border-2 bg-muted/30 overflow-hidden transition-all ${
                      formData.character_id === char.id
                        ? 'border-primary ring-2 ring-primary/50 scale-105'
                        : 'border-muted hover:border-primary/50'
                    }`}
                  >
                    <img
                      src={`/avatars/${char.id}.png`}
                      alt={char.name}
                      className="w-full h-full object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Class/Type */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {CLASS_OPTIONS.map((cls) => (
                  <Button
                    key={cls.id}
                    variant={selectedClass === cls.id ? 'default' : 'outline'}
                    onClick={() => handleClassChange(cls.id)}
                    className="flex-1"
                  >
                    <div className="flex flex-col items-center">
                      <span>{cls.name}</span>
                      <span className="text-xs opacity-70">{cls.description}</span>
                    </div>
                  </Button>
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

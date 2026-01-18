import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAvatarSelection } from '@/hooks/useAvatarSelection';
import { AvatarPreview } from '@/components/AvatarPreview';
import { SpriteSelector } from '@/components/SpriteSelector';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Navigation from '@/components/Navigation';
import { Save, ArrowLeft } from 'lucide-react';

export default function Avatar() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { heads, bodies, currentSelection, isLoading, saveSelection } = useAvatarSelection();

  const [selectedHeadId, setSelectedHeadId] = useState<string | null>(null);
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Initialize selections from current profile
  useEffect(() => {
    if (currentSelection) {
      setSelectedHeadId(currentSelection.selected_head_id);
      setSelectedBodyId(currentSelection.selected_body_id);
    }
  }, [currentSelection]);

  // Get selected sprite image URLs for preview
  const selectedHead = heads.find(h => h.id === selectedHeadId);
  const selectedBody = bodies.find(b => b.id === selectedBodyId);

  const handleSave = () => {
    if (selectedHeadId && selectedBodyId) {
      saveSelection.mutate({ headId: selectedHeadId, bodyId: selectedBodyId });
    }
  };

  const canSave = selectedHeadId && selectedBodyId && !saveSelection.isPending;
  const hasChanges = 
    selectedHeadId !== currentSelection?.selected_head_id ||
    selectedBodyId !== currentSelection?.selected_body_id;

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-44 w-full max-w-md mx-auto" />
            <Skeleton className="h-32 w-full" />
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
          <h1 className="text-2xl font-bold text-foreground">Personalizar Avatar</h1>
        </div>

        {/* Preview Card */}
        <Card className="mb-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-center text-lg">Pré-visualização</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-6">
            <div className="bg-gradient-to-b from-primary/20 to-primary/5 rounded-xl p-6">
              <AvatarPreview
                headImageUrl={selectedHead?.image_url ?? null}
                bodyImageUrl={selectedBody?.image_url ?? null}
                size="lg"
              />
            </div>
            {(!selectedHeadId || !selectedBodyId) && (
              <p className="mt-4 text-sm text-muted-foreground text-center">
                Selecione uma cabeça e um corpo para seu avatar
              </p>
            )}
          </CardContent>
        </Card>

        {/* Selectors */}
        <div className="space-y-8 mb-8">
          <SpriteSelector
            title="Escolha a Cabeça"
            sprites={heads}
            selectedId={selectedHeadId}
            onSelect={setSelectedHeadId}
          />

          <SpriteSelector
            title="Escolha o Corpo"
            sprites={bodies}
            selectedId={selectedBodyId}
            onSelect={setSelectedBodyId}
          />
        </div>

        {/* Save Button */}
        <div className="sticky bottom-4 flex justify-center">
          <Button
            size="lg"
            onClick={handleSave}
            disabled={!canSave || !hasChanges}
            className="shadow-lg"
          >
            <Save className="w-5 h-5 mr-2" />
            {saveSelection.isPending ? 'Salvando...' : 'Salvar Avatar'}
          </Button>
        </div>
      </main>
    </div>
  );
}

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useBase } from '@/hooks/useBase';
import Navigation from '@/components/Navigation';
import { CampfireCard } from '@/components/CampfireCard';
import { AttributesSection } from '@/components/AttributesSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Castle, Flame } from 'lucide-react';
import StreakBadge from '@/components/StreakBadge';
import { InfoIcon } from '@/components/mentor/InfoIcon';

export default function BasePage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, profile } = useAuth();
  const { base, structures, attributes, isLoading } = useBase();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const campfire = structures.find(s => s.structure_key === 'campfire');

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8 pt-28 md:pt-24 max-w-4xl">
          <div className="space-y-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-64 w-full" />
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Castle className="w-6 h-6 text-accent" />
                {base?.name ?? 'Acampamento'}
                <InfoIcon topic="base" />
              </h1>
              <p className="text-sm text-muted-foreground">Sua base de operações</p>
            </div>
          </div>
          
          {/* Current streak */}
          {profile && (
            <StreakBadge streak={profile.current_streak} size="lg" showInfoIcon />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Structures Section */}
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                Estruturas
              </h2>
              
              {campfire ? (
                <CampfireCard structure={campfire} />
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    <Flame className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Carregando estruturas...</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Base Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Sobre a Base</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>
                  O <strong className="text-foreground">Acampamento</strong> é o seu ponto de partida. 
                  Aqui você pode melhorar estruturas que fornecem bônus passivos.
                </p>
                <p>
                  A <strong className="text-foreground">Fogueira do Descanso</strong> evolui 
                  conforme você mantém sua sequência diária de tarefas.
                </p>
                <ul className="list-disc list-inside space-y-1 mt-3">
                  <li>Nível 2: Requer 7 dias de streak</li>
                  <li>Nível 3: Requer 21 dias de streak</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Attributes Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              ⚔️ Desenvolvimento Pessoal
            </h2>
            <AttributesSection attributes={attributes} isLoading={isLoading} />
            
            {/* Attributes explanation */}
            <Card className="mt-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Como funcionam os Atributos</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>
                  Atributos representam seu desenvolvimento pessoal real. 
                  Eles <strong className="text-foreground">não podem ser aumentados manualmente</strong> — 
                  só crescem quando você alcança marcos específicos.
                </p>
                <p>
                  Passe o mouse sobre cada atributo para ver como aumentá-lo.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

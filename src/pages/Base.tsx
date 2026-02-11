import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useBase, BASE_LEVEL_INFO, BASE_REQUIREMENTS } from '@/hooks/useBase';
import Navigation from '@/components/Navigation';
import { CampfireCard } from '@/components/CampfireCard';
import { AttributesSection } from '@/components/AttributesSection';
import { BaseImage } from '@/components/BaseImage';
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
        <main className="container mx-auto px-4 py-8 max-w-4xl">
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
      <main className="container mx-auto px-4 py-8 max-w-4xl">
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

        <div className="space-y-6">
          {/* Base Image - Full width */}
          <Card>
            <CardContent className="py-6">
              <BaseImage level={base?.level ?? 1} />
              
              {/* Next base level requirements */}
              {base && base.level < 5 && (
                <div className="mt-6 pt-4 border-t border-border">
                  <p className="text-sm text-center text-muted-foreground mb-3">
                    Próximo nível: <strong className="text-foreground">{BASE_LEVEL_INFO[(base.level + 1) as 2 | 3 | 4 | 5]?.name}</strong>
                  </p>
                  <div className="flex justify-center gap-6 text-xs text-muted-foreground">
                    {BASE_REQUIREMENTS[(base.level + 1) as 2 | 3 | 4 | 5] && (
                      <>
                        <span>
                          🔥 Streak: {profile?.current_streak ?? 0}/{BASE_REQUIREMENTS[(base.level + 1) as 2 | 3 | 4 | 5].streak} dias
                        </span>
                        {'level' in BASE_REQUIREMENTS[(base.level + 1) as 2 | 3 | 4 | 5] && (
                          <span>
                            ⭐ Nível: {profile?.level ?? 1}/{(BASE_REQUIREMENTS[(base.level + 1) as 4 | 5] as { level: number }).level}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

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
                  <CardTitle className="text-base">Evolução da Base</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Sua base evolui conforme você mantém seu streak e aumenta de nível.
                    Cada nível aumenta seu ganho de fragmentos!
                  </p>

                  {/* Current bonus display */}
                  {base && base.level > 1 && (
                    <div className="mt-3 p-3 bg-accent/10 rounded-lg border border-accent/20">
                      <p className="text-accent font-medium text-center">
                        Bônus atual: {BASE_LEVEL_INFO[base.level as keyof typeof BASE_LEVEL_INFO].bonus}
                      </p>
                    </div>
                  )}

                  <ul className="list-none space-y-2 mt-3">
                    <li className={base?.level === 1 ? 'text-foreground font-medium' : ''}>
                      <strong>Nível 1:</strong> Início da jornada
                    </li>
                    <li className={base?.level === 2 ? 'text-foreground font-medium' : ''}>
                      <strong>Nível 2:</strong> Streak 7 dias → <span className="text-accent">+10% Fragmentos</span>
                    </li>
                    <li className={base?.level === 3 ? 'text-foreground font-medium' : ''}>
                      <strong>Nível 3:</strong> Streak 21 dias → <span className="text-accent">+20% Fragmentos</span>
                    </li>
                    <li className={base?.level === 4 ? 'text-foreground font-medium' : ''}>
                      <strong>Nível 4:</strong> Streak 45 dias + Nível 10 → <span className="text-accent">+30% Fragmentos</span>
                    </li>
                    <li className={base?.level === 5 ? 'text-foreground font-medium' : ''}>
                      <strong>Nível 5:</strong> Streak 90 dias + Nível 20 → <span className="text-accent">+40% Fragmentos</span>
                    </li>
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
        </div>
      </main>
    </div>
  );
}

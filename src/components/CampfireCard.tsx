import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Sparkles, AlertCircle } from 'lucide-react';
import { BaseStructure, STRUCTURE_INFO } from '@/hooks/useBase';
import { useAuth } from '@/contexts/AuthContext';
import { InfoIcon } from './mentor/InfoIcon';
import { BaseImage } from './BaseImage';

interface CampfireCardProps {
  structure: BaseStructure;
  baseLevel?: number;
}

export const CampfireCard: React.FC<CampfireCardProps> = ({ structure, baseLevel = 1 }) => {
  const { profile } = useAuth();
  const info = STRUCTURE_INFO.campfire;
  const levelInfo = info.levels[structure.level as 1 | 2 | 3 | 4 | 5];
  
  const currentStreak = profile?.current_streak ?? 0;
  
  // Determine visual state based on level
  const getFlameColor = () => {
    switch (structure.level) {
      case 5: return 'text-blue-400';
      case 4: return 'text-purple-400';
      case 3: return 'text-orange-400';
      case 2: return 'text-yellow-500';
      default: return 'text-amber-600';
    }
  };
  
  const getGlowClass = () => {
    if (!structure.is_active) return '';
    switch (structure.level) {
      case 5: return 'shadow-lg shadow-blue-500/30';
      case 4: return 'shadow-lg shadow-purple-500/30';
      case 3: return 'shadow-lg shadow-orange-500/30';
      case 2: return 'shadow-md shadow-yellow-500/20';
      default: return '';
    }
  };

  // Calculate next level requirement
  const getNextRequirement = () => {
    if (structure.level >= 5) return null;
    const nextLevel = (structure.level + 1) as 2 | 3 | 4 | 5;
    const req = info.requirements[nextLevel];
    return { level: nextLevel, streak: req.streak, playerLevel: 'level' in req ? req.level : undefined };
  };

  const nextReq = getNextRequirement();

  return (
    <Card className={`relative overflow-hidden transition-shadow ${getGlowClass()}`}>
      {/* Background glow effect */}
      {structure.is_active && structure.level >= 2 && (
        <div className="absolute inset-0 bg-gradient-to-t from-orange-500/5 to-transparent pointer-events-none" />
      )}
      
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className={`w-6 h-6 ${getFlameColor()} ${structure.is_active && structure.level >= 2 ? 'animate-pulse' : ''}`} />
            <span>{info.name}</span>
            <InfoIcon topic="campfire" />
          </div>
          <Badge variant={structure.is_active ? 'default' : 'secondary'} className="text-xs">
            Nível {structure.level}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current level info */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">{levelInfo.name}</p>
          <p className="text-sm text-muted-foreground">{levelInfo.description}</p>
          
          {/* Active bonus indicator */}
          {structure.level >= 2 && (
            <div className={`flex items-center gap-2 text-sm ${structure.is_active ? 'text-accent' : 'text-muted-foreground'}`}>
              {structure.is_active ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Bônus ativo: {'bonus' in levelInfo ? levelInfo.bonus : ''}</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4" />
                  <span>Bônus pausado (streak quebrado)</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Progress to next level */}
        {nextReq && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">
              Próximo nível: {info.levels[nextReq.level].name}
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span>Streak necessário: {nextReq.streak} dias</span>
                <span className={currentStreak >= nextReq.streak ? 'text-green-500' : ''}>
                  {currentStreak}/{nextReq.streak}
                </span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-accent to-primary transition-all"
                  style={{ width: `${Math.min((currentStreak / nextReq.streak) * 100, 100)}%` }}
                />
              </div>
              {nextReq.playerLevel && (
                <div className="flex items-center justify-between text-xs mt-2">
                  <span>Nível do personagem: {nextReq.playerLevel}</span>
                  <span className={(profile?.level ?? 1) >= nextReq.playerLevel ? 'text-green-500' : ''}>
                    {profile?.level ?? 1}/{nextReq.playerLevel}
                  </span>
                </div>
              )}
            </div>
            
            {/* Base Image */}
            <div className="mt-4 flex justify-center">
              <BaseImage level={baseLevel} showLabel={false} className="max-w-[180px]" />
            </div>
          </div>
        )}

        {/* Max level reached */}
        {structure.level >= 5 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-accent flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Nível máximo alcançado!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

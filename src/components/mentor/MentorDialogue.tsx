import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MentorPortrait } from './MentorPortrait';
import { MentorMessage } from '@/hooks/useMentor';

interface MentorDialogueProps {
  message: MentorMessage;
  onAcknowledge?: () => void;
  showActions?: boolean;
  compact?: boolean;
}

export const MentorDialogue: React.FC<MentorDialogueProps> = ({
  message,
  onAcknowledge,
  showActions = true,
  compact = false
}) => {
  const lines = message.content.split('\n').filter(line => line.trim());

  if (compact) {
    return (
      <div className="flex gap-3 items-start">
        <MentorPortrait size="sm" />
        <div className="flex-1 space-y-2">
          <p className="text-sm font-medium text-primary">O Mentor</p>
          <div className="bg-muted/50 rounded-lg p-3 border border-border/50">
            {lines.map((line, i) => (
              <p key={i} className="text-sm text-foreground leading-relaxed">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-background to-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-4">
          <MentorPortrait size="md" animate />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">O Mentor</p>
            <CardTitle className="text-lg">{message.title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="pl-4 border-l-2 border-primary/30 space-y-3">
          {lines.map((line, i) => (
            <p key={i} className="text-foreground leading-relaxed italic">
              "{line}"
            </p>
          ))}
        </div>
        
        {showActions && onAcknowledge && (
          <div className="flex justify-end pt-2">
            <Button onClick={onAcknowledge} variant="default" size="sm">
              Entendi
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

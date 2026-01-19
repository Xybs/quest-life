import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MentorPortrait } from './MentorPortrait';
import { MentorMessage } from '@/hooks/useMentor';

interface MentorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: MentorMessage | null;
  onAcknowledge?: () => void;
}

export const MentorModal: React.FC<MentorModalProps> = ({
  open,
  onOpenChange,
  message,
  onAcknowledge
}) => {
  if (!message) return null;

  const lines = message.content.split('\n').filter(line => line.trim());

  const handleAcknowledge = () => {
    onAcknowledge?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-2">
            <MentorPortrait size="md" animate />
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">O Mentor</p>
              <DialogTitle className="text-lg">{message.title}</DialogTitle>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="pl-4 border-l-2 border-primary/30 space-y-3">
            {lines.map((line, i) => (
              <p key={i} className="text-foreground leading-relaxed italic">
                "{line}"
              </p>
            ))}
          </div>
          
          <div className="flex justify-end pt-2">
            <Button onClick={handleAcknowledge} variant="default" size="sm">
              Entendi
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

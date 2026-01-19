import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen, MessageCircle } from 'lucide-react';
import { MentorLogEntry } from '@/hooks/useMentor';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MentorLogProps {
  entries: MentorLogEntry[];
  isLoading?: boolean;
}

export const MentorLog: React.FC<MentorLogProps> = ({
  entries,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="w-4 h-4" />
            Registro do Mentor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="w-4 h-4" />
            Registro do Mentor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma mensagem ainda.</p>
            <p className="text-xs">O Mentor aparecerá conforme você progride.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpen className="w-4 h-4" />
          Registro do Mentor
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {entries.length} mensagem{entries.length !== 1 ? 's' : ''} recebida{entries.length !== 1 ? 's' : ''}
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {entries.map((entry) => {
              const lines = entry.message_content.split('\n').filter(line => line.trim());
              return (
                <div 
                  key={entry.id} 
                  className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-primary font-medium">O Mentor</span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(entry.shown_at), "dd 'de' MMM, HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="pl-2 border-l-2 border-primary/20">
                    {lines.map((line, i) => (
                      <p key={i} className="text-sm text-foreground/80 italic leading-relaxed">
                        "{line}"
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

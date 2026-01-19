import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/Navigation';
import { MentorPortrait, MentorDialogue, MentorLog } from '@/components/mentor';
import { useMentor, MENTOR_HELP, MentorMessage } from '@/hooks/useMentor';
import { 
  Castle,
  Flame, 
  Zap, 
  Diamond, 
  Sparkles,
  Heart,
  Sword,
  Shield,
  BookOpen,
  ChevronRight
} from 'lucide-react';

const HELP_TOPICS = [
  { key: 'base', label: 'Acampamento', icon: Castle, color: 'text-amber-500' },
  { key: 'campfire', label: 'Fogueira', icon: Flame, color: 'text-orange-500' },
  { key: 'streak', label: 'Streak', icon: Flame, color: 'text-red-500' },
  { key: 'attributes', label: 'Atributos', icon: Sparkles, color: 'text-purple-500' },
  { key: 'xp', label: 'XP', icon: Zap, color: 'text-yellow-500' },
  { key: 'shards', label: 'Shards', icon: Diamond, color: 'text-cyan-500' },
  { key: 'hp', label: 'Vida', icon: Heart, color: 'text-red-500' },
  { key: 'classes', label: 'Classes', icon: Sword, color: 'text-blue-500' },
];

const ATTRIBUTE_TOPICS = [
  { key: 'strength', label: 'Força', emoji: '💪' },
  { key: 'resilience', label: 'Resistência', emoji: '🛡️' },
  { key: 'intellect', label: 'Intelecto', emoji: '📚' },
  { key: 'focus', label: 'Foco', emoji: '🎯' },
  { key: 'vitality', label: 'Vitalidade', emoji: '❤️' },
];

const Help = () => {
  const { mentorLog, isLoading, requestHelp } = useMentor();
  const [selectedTopic, setSelectedTopic] = useState<MentorMessage | null>(null);

  const handleTopicClick = async (topicKey: string) => {
    const message = await requestHelp(topicKey);
    setSelectedTopic(message);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="p-4 pb-24 md:pb-8 pt-28 md:pt-24">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header with Mentor */}
          <Card className="border-primary/20 bg-gradient-to-br from-background to-primary/5">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <MentorPortrait size="lg" />
                <div className="text-center md:text-left space-y-2">
                  <Badge variant="outline" className="text-xs">O Mentor</Badge>
                  <h1 className="text-2xl md:text-3xl font-bold">Guia do Aventureiro</h1>
                  <p className="text-muted-foreground">
                    Bem-vindo, viajante. Aqui você encontrará respostas para suas dúvidas.
                    Escolha um tópico e eu explicarei.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="topics" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="topics" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Tópicos
              </TabsTrigger>
              <TabsTrigger value="log" className="flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Registro
              </TabsTrigger>
            </TabsList>

            <TabsContent value="topics" className="space-y-6">
              {/* Selected Topic Display */}
              {selectedTopic && (
                <MentorDialogue 
                  message={selectedTopic} 
                  showActions={false}
                />
              )}

              {/* Main Topics */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Mecânicas Principais</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {HELP_TOPICS.map((topic) => {
                      const Icon = topic.icon;
                      const isSelected = selectedTopic?.key === `help_${topic.key}`;
                      return (
                        <button
                          key={topic.key}
                          onClick={() => handleTopicClick(topic.key)}
                          className={`flex items-center gap-2 p-3 rounded-lg border transition-all text-left hover:bg-muted/50 ${
                            isSelected ? 'border-primary bg-primary/5' : 'border-border'
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${topic.color}`} />
                          <span className="text-sm font-medium">{topic.label}</span>
                          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Attributes */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    Atributos Detalhados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {ATTRIBUTE_TOPICS.map((topic) => {
                      const isSelected = selectedTopic?.key === `help_${topic.key}`;
                      return (
                        <button
                          key={topic.key}
                          onClick={() => handleTopicClick(topic.key)}
                          className={`flex items-center gap-2 p-3 rounded-lg border transition-all text-left hover:bg-muted/50 ${
                            isSelected ? 'border-primary bg-primary/5' : 'border-border'
                          }`}
                        >
                          <span className="text-lg">{topic.emoji}</span>
                          <span className="text-sm font-medium">{topic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Tips */}
              <Card className="border-amber-500/20 bg-amber-500/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-500" />
                    Dicas do Mentor
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-lg">🔥</span>
                    <p className="text-sm text-muted-foreground">
                      <strong>Streak é tudo.</strong> Complete todas as tarefas diárias para manter sua sequência.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-lg">⚡</span>
                    <p className="text-sm text-muted-foreground">
                      <strong>XP vem do esforço.</strong> Tarefas difíceis rendem mais experiência.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-lg">💎</span>
                    <p className="text-sm text-muted-foreground">
                      <strong>Shards são para recompensas.</strong> Crie motivações reais para você mesmo.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-lg">✨</span>
                    <p className="text-sm text-muted-foreground">
                      <strong>Atributos refletem ação.</strong> Eles crescem com base no que você realmente faz.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="log">
              <MentorLog entries={mentorLog} isLoading={isLoading} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Help;

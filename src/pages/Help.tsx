import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Navigation from '@/components/Navigation';
import { 
  Zap, 
  Flame, 
  Diamond, 
  Target, 
  CheckCircle2, 
  RefreshCw, 
  Trophy, 
  Sword, 
  Shield, 
  Heart,
  Clock,
  Gift,
  Star,
  HelpCircle,
  Skull
} from 'lucide-react';

const Help = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="p-4 pb-24 md:pb-8 pt-28 md:pt-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <HelpCircle className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Como Funciona</h1>
          </div>
          <p className="text-muted-foreground">
            Guia completo para dominar o QuestLife e alcançar seus objetivos!
          </p>
        </div>

        {/* Quick Overview */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              Visão Geral
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p>
              O <strong>QuestLife</strong> transforma suas tarefas diárias em uma aventura gamificada! 
              Complete tarefas, ganhe XP, suba de nível e colete Shards para resgatar recompensas personalizadas.
            </p>
          </CardContent>
        </Card>

        {/* Main Accordion */}
        <Accordion type="multiple" className="space-y-4">
          {/* XP System */}
          <AccordionItem value="xp" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-yellow-500/20">
                  <Zap className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Sistema de XP e Níveis</h3>
                  <p className="text-sm text-muted-foreground">Como ganhar experiência e subir de nível</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                XP (Experiência) é ganho ao completar tarefas e hábitos. Quanto mais difícil a tarefa, mais XP você ganha!
              </p>
              
              <div className="grid gap-3">
                <h4 className="font-medium">XP por Dificuldade de Tarefa:</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                    <Badge variant="outline" className="bg-green-500/20 text-green-700 border-green-500/30 mb-2">Fácil</Badge>
                    <p className="text-2xl font-bold text-green-600">10 XP</p>
                  </div>
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-center">
                    <Badge variant="outline" className="bg-yellow-500/20 text-yellow-700 border-yellow-500/30 mb-2">Média</Badge>
                    <p className="text-2xl font-bold text-yellow-600">25 XP</p>
                  </div>
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                    <Badge variant="outline" className="bg-red-500/20 text-red-700 border-red-500/30 mb-2">Difícil</Badge>
                    <p className="text-2xl font-bold text-red-600">50 XP</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium">Como funciona o Level Up:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Cada nível requer <strong>(nível atual × 100) XP</strong> para avançar</li>
                  <li>Nível 1 → 2: precisa de 100 XP</li>
                  <li>Nível 2 → 3: precisa de 200 XP</li>
                  <li>Nível 5 → 6: precisa de 500 XP</li>
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Streak System */}
          <AccordionItem value="streak" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-orange-500/20">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Sistema de Streak</h3>
                  <p className="text-sm text-muted-foreground">Mantenha sua sequência de dias produtivos</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-orange-500" />
                  <h4 className="font-medium text-orange-700">Importante!</h4>
                </div>
                <p className="text-sm">
                  O streak é calculado automaticamente <strong>às 23:59</strong> de cada dia.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Como funciona:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Complete <strong>todas as tarefas diárias</strong> antes das 23:59</li>
                  <li>Se completar tudo, seu streak aumenta em +1</li>
                  <li>Se deixar tarefas diárias pendentes, o streak é resetado para 0</li>
                  <li>O maior streak alcançado fica registrado no seu perfil</li>
                </ul>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Gift className="h-4 w-4 text-purple-500" />
                  Bônus de Streak Semanal
                </h4>
                <p className="text-muted-foreground">
                  A cada <strong>7 dias consecutivos</strong> de streak, você recebe um bônus de <strong>+100 Shards</strong>!
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Shards System */}
          <AccordionItem value="shards" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-purple-500/20">
                  <Diamond className="h-5 w-5 text-purple-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Shards (Moeda)</h3>
                  <p className="text-sm text-muted-foreground">Como ganhar e usar sua moeda</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                Shards são a moeda do QuestLife. Use-os para resgatar recompensas que você mesmo criou!
              </p>

              <div className="grid gap-3">
                <h4 className="font-medium">Shards por Tarefa:</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                    <Badge variant="outline" className="bg-green-500/20 text-green-700 border-green-500/30 mb-2">Fácil</Badge>
                    <p className="text-2xl font-bold text-purple-600">2 💎</p>
                  </div>
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-center">
                    <Badge variant="outline" className="bg-yellow-500/20 text-yellow-700 border-yellow-500/30 mb-2">Média</Badge>
                    <p className="text-2xl font-bold text-purple-600">5 💎</p>
                  </div>
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                    <Badge variant="outline" className="bg-red-500/20 text-red-700 border-red-500/30 mb-2">Difícil</Badge>
                    <p className="text-2xl font-bold text-purple-600">10 💎</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Outras formas de ganhar:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Completar hábitos: <strong>+5 Shards</strong></li>
                  <li>Streak de 7 dias: <strong>+100 Shards</strong></li>
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Task Types */}
          <AccordionItem value="tasks" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-blue-500/20">
                  <CheckCircle2 className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Tipos de Tarefas</h3>
                  <p className="text-sm text-muted-foreground">Entenda os diferentes tipos de tarefas</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <div className="grid gap-3">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-5 w-5 text-blue-500" />
                    <h4 className="font-medium">Única</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tarefa que precisa ser feita apenas uma vez. Após completar, ela é marcada como concluída permanentemente.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-2">
                    <RefreshCw className="h-5 w-5 text-green-500" />
                    <h4 className="font-medium">Diária</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tarefa que se repete todos os dias. É resetada automaticamente à meia-noite. 
                    <strong> Essas tarefas contam para o streak!</strong>
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-2">
                    <RefreshCw className="h-5 w-5 text-purple-500" />
                    <h4 className="font-medium">Semanal</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tarefa que se repete toda semana. É resetada no início de cada semana.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Goals */}
          <AccordionItem value="goals" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-indigo-500/20">
                  <Target className="h-5 w-5 text-indigo-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Metas</h3>
                  <p className="text-sm text-muted-foreground">Organize suas tarefas em objetivos maiores</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                Metas são objetivos maiores que agrupam várias tarefas. Use-as para organizar projetos ou conquistas de longo prazo.
              </p>

              <div className="space-y-2">
                <h4 className="font-medium">Categorias de Metas:</h4>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-blue-500/20 text-blue-700 border-blue-500/30">
                    Pessoal
                  </Badge>
                  <Badge variant="outline" className="bg-green-500/20 text-green-700 border-green-500/30">
                    Profissional
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Ao criar uma tarefa, você pode vinculá-la a uma meta existente para acompanhar seu progresso.
              </p>
            </AccordionContent>
          </AccordionItem>

          {/* Habits */}
          <AccordionItem value="habits" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-teal-500/20">
                  <RefreshCw className="h-5 w-5 text-teal-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Hábitos</h3>
                  <p className="text-sm text-muted-foreground">Construa rotinas positivas</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                Hábitos são ações repetitivas que você quer incorporar na sua rotina. Diferente das tarefas, hábitos podem ter um contador.
              </p>

              <div className="space-y-2">
                <h4 className="font-medium">Exemplo:</h4>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <p className="font-medium">Beber água 💧</p>
                  <p className="text-sm text-muted-foreground">Meta: 8 copos por dia</p>
                  <p className="text-sm text-muted-foreground">Cada vez que beber, clique para incrementar o contador.</p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Ao atingir a meta do hábito, você ganha XP e +5 Shards!
              </p>
            </AccordionContent>
          </AccordionItem>

          {/* Rewards */}
          <AccordionItem value="rewards" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500/20">
                  <Trophy className="h-5 w-5 text-amber-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Recompensas</h3>
                  <p className="text-sm text-muted-foreground">Crie suas próprias recompensas</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                Crie recompensas personalizadas e use seus Shards para resgatá-las! Você define o custo e a descrição.
              </p>

              <div className="space-y-2">
                <h4 className="font-medium">Exemplos de recompensas:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Assistir um episódio de série - 20 Shards</li>
                  <li>Comprar um doce - 50 Shards</li>
                  <li>Dia de folga - 200 Shards</li>
                  <li>Jantar especial - 500 Shards</li>
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Health System */}
          <AccordionItem value="health" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-red-500/20">
                  <Heart className="h-5 w-5 text-red-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Sistema de Vida (HP)</h3>
                  <p className="text-sm text-muted-foreground">Cuide da saúde do seu personagem</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  <h4 className="font-medium text-red-700">Vida Máxima: 50 HP</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Todos os personagens têm 50 pontos de vida, independente do nível.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Como perder HP:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Ao final do dia, tarefas diárias não completadas causam <strong>-5 HP cada</strong> (máximo -25 HP)</li>
                  <li>O cálculo é feito às 23:59 junto com o streak</li>
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="flex items-center gap-2 mb-2">
                  <Skull className="h-5 w-5 text-destructive" />
                  <h4 className="font-medium text-destructive">Morte (HP = 0)</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Se sua vida chegar a 0, você perde <strong>50 XP</strong> e <strong>todos os Shards</strong> acumulados. A vida é restaurada para 50 HP.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Character Classes */}
          <AccordionItem value="classes" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-rose-500/20">
                  <Sword className="h-5 w-5 text-rose-500" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Classes de Personagem</h3>
                  <p className="text-sm text-muted-foreground">Escolha seu estilo de jogo com habilidades únicas</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <p>
                Cada classe tem uma habilidade especial que afeta a jogabilidade!
              </p>

              <div className="grid gap-3">
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sword className="h-5 w-5 text-red-500" />
                    <h4 className="font-medium text-red-700">Dano ⚔️</h4>
                    <Badge variant="outline" className="ml-auto bg-red-500/20 text-red-700 border-red-500/30">+2% XP</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    O guerreiro focado em causar impacto. Ganha <strong>2% de XP bônus</strong> em todas as tarefas e hábitos completados!
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-5 w-5 text-blue-500" />
                    <h4 className="font-medium text-blue-700">Tank 🛡️</h4>
                    <Badge variant="outline" className="ml-auto bg-blue-500/20 text-blue-700 border-blue-500/30">Escudo</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    O protetor resiliente. Possui um <strong>escudo</strong> que protege o streak e evita perda de HP por 1 dia caso não complete todas as tarefas.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    <Clock className="inline h-3 w-3 mr-1" />
                    O escudo recarrega <strong>5 dias</strong> após ser usado.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="h-5 w-5 text-green-500" />
                    <h4 className="font-medium text-green-700">Healer 💚</h4>
                    <Badge variant="outline" className="ml-auto bg-green-500/20 text-green-700 border-green-500/30">Cura</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    O curandeiro equilibrado. Pode <strong>recuperar 5 HP</strong> uma vez por dia usando sua habilidade especial.
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Acesse a página <strong>Avatar</strong> para escolher sua classe!
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Tips Card */}
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <Star className="h-5 w-5" />
              Dicas para o Sucesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-amber-500">✓</span>
                <span>Comece com tarefas fáceis para criar momentum</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">✓</span>
                <span>Use tarefas diárias para construir hábitos consistentes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">✓</span>
                <span>Crie recompensas que realmente te motivem</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">✓</span>
                <span>Agrupe tarefas relacionadas em metas para melhor organização</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">✓</span>
                <span>Complete todas as tarefas diárias antes das 23:59 para manter o streak!</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
};

export default Help;

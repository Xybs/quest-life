import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Target, 
  ListTodo, 
  Repeat, 
  Gift, 
  Sparkles, 
  Shield, 
  Sword,
  Check,
  Zap,
  Trophy,
  Heart
} from 'lucide-react';

const Landing: React.FC = () => {
  const features = [
    {
      icon: Target,
      title: 'Metas',
      description: 'Defina e acompanhe suas metas pessoais e profissionais'
    },
    {
      icon: ListTodo,
      title: 'Tarefas',
      description: 'Organize suas tarefas diárias, semanais e únicas'
    },
    {
      icon: Repeat,
      title: 'Hábitos',
      description: 'Construa hábitos saudáveis com acompanhamento diário'
    },
    {
      icon: Gift,
      title: 'Recompensas',
      description: 'Crie recompensas personalizadas para suas conquistas'
    },
    {
      icon: Sparkles,
      title: 'Sistema de XP',
      description: 'Ganhe experiência e suba de nível completando atividades'
    },
    {
      icon: Sword,
      title: 'Avatar RPG',
      description: 'Personalize seu avatar e desbloqueie itens exclusivos'
    }
  ];

  const planBenefits = [
    'Acesso a todas as funcionalidades',
    'Metas ilimitadas',
    'Tarefas ilimitadas',
    'Hábitos ilimitados',
    'Sistema completo de XP e níveis',
    'Avatar personalizável',
    'Avatares desbloqueáveis por nível',
    'Sistema de streaks e recompensas',
    'Todas as futuras atualizações'
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-xp to-xp-glow flex items-center justify-center">
              <Sword className="h-6 w-6 text-background" />
            </div>
            <span className="text-xl font-bold text-foreground">QuestLife</span>
          </div>
          <Link to="/auth">
            <Button variant="outline" className="border-xp text-xp hover:bg-xp/10">
              Entrar
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center overflow-visible">
        <Badge variant="secondary" className="mb-4 bg-xp/20 text-xp border-xp/30">
          <Zap className="h-3 w-3 mr-1" />
          Gamifique sua vida
        </Badge>
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight break-words">
          Transforme suas tarefas em
          <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-xp to-xp-glow inline-block">
            aventuras épicas
          </span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          QuestLife é o app de produtividade gamificado que transforma suas metas, tarefas e hábitos 
          em uma jornada de RPG. Ganhe XP, suba de nível e desbloqueie recompensas!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/auth">
            <Button size="lg" className="bg-gradient-to-r from-xp to-xp-glow hover:opacity-90 text-background font-semibold px-8">
              <Sparkles className="h-5 w-5 mr-2" />
              Começar Agora
            </Button>
          </Link>
          <a href="#pricing">
            <Button size="lg" variant="outline" className="border-border hover:bg-accent">
              Ver Planos
            </Button>
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Tudo que você precisa para
            <span className="text-xp"> evoluir</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Ferramentas poderosas para gerenciar sua vida com diversão
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="bg-card/50 border-border/50 hover:border-xp/30 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-xp/10 flex items-center justify-center mb-3">
                  <feature.icon className="h-6 w-6 text-xp" />
                </div>
                <CardTitle className="text-foreground">{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Plano simples,
            <span className="text-xp"> acesso completo</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Um único plano com tudo incluso, sem surpresas
          </p>
        </div>
        
        <div className="max-w-md mx-auto">
          <Card className="relative overflow-hidden border-2 border-xp/50 bg-gradient-to-b from-card to-card/80">
            <div className="absolute top-0 right-0 w-32 h-32 bg-xp/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <CardHeader className="text-center pb-2 relative">
              <Badge className="w-fit mx-auto mb-4 bg-xp text-background">
                <Trophy className="h-3 w-3 mr-1" />
                Acesso Vitalício
              </Badge>
              <CardTitle className="text-2xl text-foreground">Plano Aventureiro</CardTitle>
              <CardDescription>Acesso completo a todas as funcionalidades</CardDescription>
              <div className="mt-6">
                <span className="text-5xl font-bold text-foreground">R$ 19</span>
                <span className="text-2xl text-foreground">,90</span>
                <span className="text-muted-foreground ml-2">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ul className="space-y-3 mb-8">
                {planBenefits.map((benefit, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-success" />
                    </div>
                    <span className="text-foreground text-sm">{benefit}</span>
                  </li>
                ))}
              </ul>
              <a href="https://checkout.nexano.com.br/checkout/cmkk5hoaf09m7mu1rfoffgfxr?offer=ZRIAMTP" className="block">
                <Button className="w-full bg-gradient-to-r from-xp to-xp-glow hover:opacity-90 text-background font-semibold h-12">
                  <Heart className="h-5 w-5 mr-2" />
                  Começar Minha Jornada
                </Button>
              </a>
              <p className="text-center text-xs text-muted-foreground mt-4">
                Cancele quando quiser • Sem taxas escondidas
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-gradient-to-r from-xp/10 to-xp-glow/10 border-xp/30">
          <CardContent className="text-center py-12">
            <Shield className="h-16 w-16 text-xp mx-auto mb-6" />
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Pronto para começar sua aventura?
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Junte-se a milhares de aventureiros que já transformaram sua produtividade em uma jornada épica.
            </p>
            <Link to="/auth">
              <Button size="lg" className="bg-gradient-to-r from-xp to-xp-glow hover:opacity-90 text-background font-semibold px-8">
                Criar Minha Conta
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-background/95">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-xp to-xp-glow flex items-center justify-center">
              <Sword className="h-4 w-4 text-background" />
            </div>
            <span className="text-lg font-bold text-foreground">QuestLife</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 QuestLife. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

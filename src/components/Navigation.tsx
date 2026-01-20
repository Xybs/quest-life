import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Target,
  ListTodo,
  LogOut,
  Sparkles,
  Repeat,
  Gift,
  User,
  HelpCircle,
  Castle,
  Menu,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import LevelBadge from './LevelBadge';
import XpProgressBar from './XpProgressBar';
import { ShardsBadge } from './ShardsBadge';

const Navigation: React.FC = () => {
  const location = useLocation();
  const { profile, signOut } = useAuth();

  const links = [
    { to: '/', icon: Home, label: 'Início' },
    { to: '/metas', icon: Target, label: 'Metas' },
    { to: '/tarefas', icon: ListTodo, label: 'Tarefas' },
    { to: '/habitos', icon: Repeat, label: 'Hábitos' },
    { to: '/recompensas', icon: Gift, label: 'Recompensas' },
    { to: '/base', icon: Castle, label: 'Base' },
    { to: '/avatar', icon: User, label: 'Avatar' },
    { to: '/ajuda', icon: HelpCircle, label: 'Ajuda' },
  ];

  return (
    <nav className="z-40 glass-card border-t-0 rounded-none rounded-b-xl">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-accent" />
            <span className="font-bold text-lg">QuestLife</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg transition-colors
                  ${location.pathname === to
                    ? 'bg-nav-active text-nav-active-foreground'
                    : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                  }
                `}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Mobile menu */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Abrir menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[86vw] max-w-sm">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-accent" />
                      <div>
                        <p className="font-semibold leading-none">QuestLife</p>
                        <p className="text-xs text-muted-foreground">Menu</p>
                      </div>
                    </div>

                    {profile && (
                      <div className="glass-card p-3">
                        <div className="flex items-center justify-between gap-3">
                          <ShardsBadge shards={profile.shards} size="sm" />
                          <LevelBadge level={profile.level} size="sm" />
                        </div>
                        <div className="mt-3">
                          <XpProgressBar xp={profile.xp} level={profile.level} showLabel={false} size="sm" />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      {links.map(({ to, icon: Icon, label }) => (
                        <Link
                          key={to}
                          to={to}
                          className={`
                            flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                            ${location.pathname === to
                              ? 'bg-nav-active text-nav-active-foreground'
                              : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                            }
                          `}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="text-sm font-medium">{label}</span>
                        </Link>
                      ))}
                    </div>

                    {profile && (
                      <Button
                        variant="outline"
                        onClick={signOut}
                        className="w-full justify-start"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Sair
                      </Button>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Desktop profile section */}
            {profile && (
              <div className="hidden md:flex items-center gap-4">
                <div className="hidden lg:flex items-center gap-3">
                  <ShardsBadge shards={profile.shards} size="sm" />
                  <LevelBadge level={profile.level} size="sm" />
                  <div className="w-24">
                    <XpProgressBar xp={profile.xp} level={profile.level} showLabel={false} size="sm" />
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={signOut}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Sair"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;


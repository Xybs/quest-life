import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Target, ListTodo, LogOut, Sparkles, Repeat, Gift, User, HelpCircle, Castle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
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
    <nav className="fixed top-0 left-0 right-0 z-40 glass-card border-t-0 rounded-none rounded-b-xl">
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
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                  }
                `}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Profile Section */}
          {profile && (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3">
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
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden flex justify-center gap-1 pb-3">
          {links.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`
                flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors text-xs
                ${location.pathname === to 
                  ? 'bg-primary text-primary-foreground' 
                  : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                }
              `}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

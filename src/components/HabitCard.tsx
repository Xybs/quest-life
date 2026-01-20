import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Plus, Pencil, Trash2, Repeat, Zap, Sword } from 'lucide-react';
import { ShardIcon } from './ShardsBadge';
import type { HabitWithLog } from '@/types/database';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface HabitCardProps {
  habit: HabitWithLog;
  onIncrement: (id: string) => Promise<void>;
  onEdit: (habit: HabitWithLog) => void;
  onDelete: (id: string) => void;
  isDanoClass?: boolean;
}

export function HabitCard({ habit, onIncrement, onEdit, onDelete, isDanoClass = false }: HabitCardProps) {
  const [incrementing, setIncrementing] = useState(false);
  
  const currentCount = habit.todayLog?.current_count || 0;
  const progress = (currentCount / habit.target_count) * 100;
  const isCompleted = habit.todayLog?.completed || false;

  const handleIncrement = async () => {
    setIncrementing(true);
    try {
      await onIncrement(habit.id);
    } finally {
      setIncrementing(false);
    }
  };

  return (
    <Card className={`border-border/50 transition-all ${isCompleted ? 'bg-action-complete/10 border-action-complete/30' : 'bg-card/50 hover:border-nav-active/50'}`}>
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-start sm:items-center gap-1.5 sm:gap-2 mb-1 flex-col sm:flex-row">
              <h3 className={`font-medium text-sm sm:text-base ${isCompleted ? 'text-muted-foreground line-through' : ''}`}>
                {habit.title}
              </h3>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs bg-muted text-muted-foreground">
                <Repeat className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {habit.frequency}
              </span>
            </div>
            
            {habit.description && (
              <p className="text-xs sm:text-sm text-muted-foreground mb-2 line-clamp-1 hidden sm:block">
                {habit.description}
              </p>
            )}
            
            <div className="flex items-center gap-2 sm:gap-4 mb-2 sm:mb-3">
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-xp">
                <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span>{habit.xp_reward} XP</span>
                {isDanoClass && (
                  <span className="hidden sm:inline-flex items-center gap-0.5 text-destructive" title="Bônus de classe Dano: +2% XP">
                    <Sword className="h-3 w-3" />
                    <span className="text-[10px]">+2%</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-shard">
                <ShardIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span className="hidden sm:inline">5 Shards</span>
                <span className="sm:hidden">5</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                <span className="hidden sm:inline">Progresso</span>
                <span>{currentCount}/{habit.target_count}</span>
              </div>
              <Progress 
                value={progress} 
                className="h-1.5 sm:h-2"
              />
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-1 sm:gap-2 flex-shrink-0">
            <Button
              size="icon"
              onClick={handleIncrement}
              disabled={isCompleted || incrementing}
              className={`h-8 w-8 sm:h-10 sm:w-10 ${isCompleted ? 'bg-secondary text-secondary-foreground' : 'bg-action-complete text-action-complete-foreground hover:bg-action-complete/90'}`}
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            
            <div className="flex gap-0.5 sm:gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 sm:h-7 sm:w-7 text-muted-foreground hover:text-foreground"
                onClick={() => onEdit(habit)}
              >
                <Pencil className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hidden sm:flex h-7 w-7 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir hábito?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. O hábito e todo seu histórico serão removidos.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(habit.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

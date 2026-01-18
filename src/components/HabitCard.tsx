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
    <Card className={`border-border/50 transition-all ${isCompleted ? 'bg-accent/20 border-accent/50' : 'bg-card/50 hover:border-primary/50'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-medium truncate ${isCompleted ? 'text-muted-foreground line-through' : ''}`}>
                {habit.title}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">
                <Repeat className="h-3 w-3" />
                {habit.frequency}
              </span>
            </div>
            
            {habit.description && (
              <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                {habit.description}
              </p>
            )}
            
            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1 text-xs text-xp">
                <Zap className="h-3 w-3" />
                <span>{habit.xp_reward} XP</span>
                {isDanoClass && (
                  <span className="inline-flex items-center gap-0.5 text-red-500" title="Bônus de classe Dano: +2% XP">
                    <Sword className="h-3 w-3" />
                    <span className="text-[10px]">+2%</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-shard">
                <ShardIcon className="h-3 w-3" />
                <span>5 Shards</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progresso</span>
                <span>{currentCount}/{habit.target_count}</span>
              </div>
              <Progress 
                value={progress} 
                className="h-2"
              />
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <Button
              size="icon"
              variant={isCompleted ? "secondary" : "default"}
              onClick={handleIncrement}
              disabled={isCompleted || incrementing}
              className="h-10 w-10"
            >
              <Plus className="h-5 w-5" />
            </Button>
            
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() => onEdit(habit)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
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

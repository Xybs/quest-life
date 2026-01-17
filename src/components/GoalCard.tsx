import React from 'react';
import { Goal } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, CheckCircle2, RotateCcw, ChevronRight } from 'lucide-react';

interface GoalCardProps {
  goal: Goal;
  taskCount?: number;
  onEdit: (goal: Goal) => void;
  onDelete: (goalId: string) => void;
  onToggleStatus: (goal: Goal) => void;
  onClick?: () => void;
}

const GoalCard: React.FC<GoalCardProps> = ({
  goal,
  taskCount = 0,
  onEdit,
  onDelete,
  onToggleStatus,
  onClick,
}) => {
  const isCompleted = goal.status === 'Concluída';

  return (
    <div 
      className={`task-card cursor-pointer ${isCompleted ? 'opacity-60' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">
              {goal.category === 'Pessoal' ? '🏠' : '💼'}
            </span>
            <h3 className={`font-semibold truncate ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
              {goal.title}
            </h3>
          </div>
          
          {goal.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
              {goal.description}
            </p>
          )}
          
          <div className="flex items-center gap-3">
            <span className={`
              inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
              ${isCompleted 
                ? 'bg-muted text-muted-foreground' 
                : 'bg-primary/20 text-primary border border-primary/30'
              }
            `}>
              {isCompleted ? 'Concluída' : 'Ativa'}
            </span>
            <span className="text-xs text-muted-foreground">
              {taskCount} {taskCount === 1 ? 'tarefa' : 'tarefas'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => onToggleStatus(goal)}
          >
            {isCompleted ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(goal)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(goal.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
};

export default GoalCard;

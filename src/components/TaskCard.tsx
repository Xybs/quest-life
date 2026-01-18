import React, { useState } from 'react';
import { Task } from '@/types/database';
import DifficultyBadge from './DifficultyBadge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Target, Calendar, Edit, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TaskCardProps {
  task: Task;
  onComplete: (taskId: string) => Promise<void>;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  showGoal?: boolean;
  isDanoClass?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  onComplete, 
  onEdit, 
  onDelete,
  showGoal = true,
  isDanoClass = false
}) => {
  const [completing, setCompleting] = useState(false);
  const isCompleted = task.status === 'Concluída';

  const handleComplete = async () => {
    if (isCompleted || completing) return;
    setCompleting(true);
    try {
      await onComplete(task.id);
    } finally {
      setCompleting(false);
    }
  };

  const typeLabels = {
    'Única': 'Única',
    'Diária': '🔄 Diária',
    'Semanal': '📅 Semanal',
  };

  return (
    <div className={`task-card ${isCompleted ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className={`font-semibold truncate ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </h3>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {typeLabels[task.type]}
            </span>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <DifficultyBadge 
              difficulty={task.difficulty} 
              showXp={!isCompleted}
              xpReward={task.xp_reward}
              isDanoClass={isDanoClass}
            />
            
            {showGoal && task.goal && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Target className="w-3 h-3" />
                {task.goal.title}
              </span>
            )}
            
            {task.due_date && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {format(new Date(task.due_date), "dd 'de' MMM", { locale: ptBR })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isCompleted && (
            <>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => onEdit(task)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                onClick={handleComplete}
                disabled={completing}
                className="btn-hero"
              >
                {completing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Concluir
                  </>
                )}
              </Button>
            </>
          )}
          
          {isCompleted && (
            <span className="flex items-center gap-1 text-primary text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" />
              Concluída
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;

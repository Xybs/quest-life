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
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start sm:items-center gap-2 mb-2 flex-col sm:flex-row">
            <h3 className={`font-semibold text-sm sm:text-base ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </h3>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {typeLabels[task.type]}
            </span>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <DifficultyBadge 
              difficulty={task.difficulty} 
              showXp={!isCompleted}
              xpReward={task.xp_reward}
              isDanoClass={isDanoClass}
            />
            
            {showGoal && task.goal && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Target className="w-3 h-3" />
                <span className="hidden sm:inline">{task.goal.title}</span>
                <span className="sm:hidden">{task.goal.title.slice(0, 12)}{task.goal.title.length > 12 ? '...' : ''}</span>
              </span>
            )}
            
            {task.due_date && (
              <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {format(new Date(task.due_date), "dd 'de' MMM", { locale: ptBR })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {!isCompleted && (
            <>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => onEdit(task)}
                >
                  <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden sm:flex h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                onClick={handleComplete}
                disabled={completing}
                size="sm"
                className="bg-action-complete text-action-complete-foreground hover:bg-action-complete/90 h-8 px-2 sm:px-4"
              >
                {completing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Concluir</span>
                  </>
                )}
              </Button>
            </>
          )}
          
          {isCompleted && (
            <span className="flex items-center gap-1 text-action-complete text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Concluída</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Task, Goal, TaskDifficulty, TaskType, XP_BY_DIFFICULTY, AttributeCategory, ATTRIBUTE_CATEGORIES } from '@/types/database';
import { Loader2 } from 'lucide-react';

const attributeCategoryOptions: AttributeCategory[] = ['Força', 'Resistência', 'Intelecto', 'Foco', 'Vitalidade'];

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (task: Partial<Task>) => Promise<void>;
  task?: Task | null;
  goals: Goal[];
}

const TaskFormDialog: React.FC<TaskFormDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
  task,
  goals,
}) => {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('Fácil');
  const [xpReward, setXpReward] = useState(10);
  const [type, setType] = useState<TaskType>('Única');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState('');
  const [attributeCategory, setAttributeCategory] = useState<AttributeCategory | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDifficulty(task.difficulty);
      setXpReward(task.xp_reward);
      setType(task.type);
      setGoalId(task.goal_id);
      setDueDate(task.due_date || '');
      setAttributeCategory(task.attribute_category);
    } else {
      setTitle('');
      setDifficulty('Fácil');
      setXpReward(10);
      setType('Única');
      setGoalId(null);
      setDueDate('');
      setAttributeCategory(null);
    }
  }, [task, open]);

  useEffect(() => {
    setXpReward(XP_BY_DIFFICULTY[difficulty]);
  }, [difficulty]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onSubmit({
        id: task?.id,
        title: title.trim(),
        difficulty,
        xp_reward: xpReward,
        type,
        goal_id: goalId,
        due_date: dueDate || null,
        attribute_category: attributeCategory,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const activeGoals = goals.filter(g => g.status === 'Ativa');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card border-border">
        <DialogHeader>
          <DialogTitle>
            {task ? 'Editar Tarefa' : 'Nova Tarefa'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Ler 10 páginas"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dificuldade</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as TaskDifficulty)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fácil">⭐ Fácil (10 XP)</SelectItem>
                  <SelectItem value="Média">⚡ Média (25 XP)</SelectItem>
                  <SelectItem value="Difícil">🔥 Difícil (50 XP)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="xp">XP Recompensa</Label>
              <Input
                id="xp"
                type="number"
                min={1}
                max={1000}
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Única">Única</SelectItem>
                <SelectItem value="Diária">🔄 Diária</SelectItem>
                <SelectItem value="Semanal">📅 Semanal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Atributo (opcional)</Label>
            <Select 
              value={attributeCategory || 'none'} 
              onValueChange={(v) => setAttributeCategory(v === 'none' ? null : v as AttributeCategory)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um atributo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {attributeCategoryOptions.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {ATTRIBUTE_CATEGORIES[cat].emoji} {ATTRIBUTE_CATEGORIES[cat].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Vincule a um atributo para progressão
            </p>
          </div>

          <div className="space-y-2">
            <Label>Meta (opcional)</Label>
            <Select value={goalId || 'none'} onValueChange={(v) => setGoalId(v === 'none' ? null : v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma meta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem meta</SelectItem>
                {activeGoals.map((goal) => (
                  <SelectItem key={goal.id} value={goal.id}>
                    {goal.category === 'Pessoal' ? '🏠' : '💼'} {goal.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Data limite (opcional)</Label>
            <Input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 btn-hero" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                task ? 'Salvar' : 'Criar'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskFormDialog;

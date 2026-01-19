import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Habit, HabitFrequency, AttributeCategory } from '@/types/database';
import { ATTRIBUTE_CATEGORIES } from '@/types/database';

const attributeCategoryOptions: AttributeCategory[] = ['Força', 'Resistência', 'Intelecto', 'Foco', 'Vitalidade'];

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit | null;
  onSubmit: (data: {
    title: string;
    description?: string;
    frequency: HabitFrequency;
    target_count: number;
    xp_reward: number;
    attribute_category?: AttributeCategory | null;
  }) => Promise<void>;
}

export function HabitFormDialog({
  open,
  onOpenChange,
  habit,
  onSubmit,
}: HabitFormDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('Diário');
  const [targetCount, setTargetCount] = useState(1);
  const [xpReward, setXpReward] = useState(10);
  const [loading, setLoading] = useState(false);
  const [attributeCategory, setAttributeCategory] = useState<AttributeCategory | null>(null);

  useEffect(() => {
    if (habit) {
      setTitle(habit.title);
      setDescription(habit.description || '');
      setFrequency(habit.frequency);
      setTargetCount(habit.target_count);
      setXpReward(habit.xp_reward);
      setAttributeCategory(habit.attribute_category);
    } else {
      setTitle('');
      setDescription('');
      setFrequency('Diário');
      setTargetCount(1);
      setXpReward(10);
      setAttributeCategory(null);
    }
  }, [habit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        frequency,
        target_count: targetCount,
        xp_reward: xpReward,
        attribute_category: attributeCategory,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {habit ? 'Editar Hábito' : 'Novo Hábito'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Beber água"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva seu hábito..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Frequência</Label>
              <Select value={frequency} onValueChange={(v) => setFrequency(v as HabitFrequency)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Diário">Diário</SelectItem>
                  <SelectItem value="Semanal">Semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target">Meta diária</Label>
              <Input
                id="target"
                type="number"
                min={1}
                max={100}
                value={targetCount}
                onChange={(e) => setTargetCount(parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="xp">XP ao completar</Label>
            <Input
              id="xp"
              type="number"
              min={1}
              max={1000}
              value={xpReward}
              onChange={(e) => setXpReward(parseInt(e.target.value) || 10)}
            />
            <p className="text-xs text-muted-foreground">
              Você também ganha 5 Shards ao completar
            </p>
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

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? 'Salvando...' : habit ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

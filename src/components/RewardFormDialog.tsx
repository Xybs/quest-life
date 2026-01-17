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
import type { Reward } from '@/types/database';

interface RewardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward?: Reward | null;
  onSubmit: (data: {
    title: string;
    description?: string;
    shard_cost: number;
  }) => Promise<void>;
}

export function RewardFormDialog({
  open,
  onOpenChange,
  reward,
  onSubmit,
}: RewardFormDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [shardCost, setShardCost] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reward) {
      setTitle(reward.title);
      setDescription(reward.description || '');
      setShardCost(reward.shard_cost);
    } else {
      setTitle('');
      setDescription('');
      setShardCost(10);
    }
  }, [reward, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        shard_cost: shardCost,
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
            {reward ? 'Editar Recompensa' : 'Nova Recompensa'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: 1 episódio de série"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva sua recompensa..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cost">Custo em Shards</Label>
            <Input
              id="cost"
              type="number"
              min={1}
              max={10000}
              value={shardCost}
              onChange={(e) => setShardCost(parseInt(e.target.value) || 10)}
            />
            <p className="text-xs text-muted-foreground">
              Dica: Tarefas dão 2-10 Shards, Hábitos dão 5 Shards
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
              {loading ? 'Salvando...' : reward ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

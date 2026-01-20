import { useState } from 'react';
import Navigation from '@/components/Navigation';
import { RewardCard } from '@/components/RewardCard';
import { RewardFormDialog } from '@/components/RewardFormDialog';
import EmptyState from '@/components/EmptyState';
import { ShardsBadge } from '@/components/ShardsBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Gift, Gem } from 'lucide-react';
import { useRewards } from '@/hooks/useRewards';
import { useAuth } from '@/contexts/AuthContext';
import type { RewardWithClaims } from '@/types/database';

export default function Rewards() {
  const { profile } = useAuth();
  const { rewards, loading, createReward, updateReward, deleteReward, claimReward } = useRewards();
  const [formOpen, setFormOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<RewardWithClaims | null>(null);

  const handleSubmit = async (data: {
    title: string;
    description?: string;
    shard_cost: number;
  }) => {
    if (editingReward) {
      await updateReward(editingReward.id, data);
    } else {
      await createReward(data);
    }
    setEditingReward(null);
  };

  const handleEdit = (reward: RewardWithClaims) => {
    setEditingReward(reward);
    setFormOpen(true);
  };

  const totalClaims = rewards.reduce((acc, r) => acc + r.claims_count, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-28 md:pt-24 pb-6 max-w-4xl">
        {/* Shards Balance Card */}
        <Card className="mb-6 bg-gradient-to-br from-shard/20 to-shard/5 border-shard/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Seus Shards</p>
                <div className="flex items-center gap-3">
                  <Gem className="h-8 w-8 text-shard" />
                  <span className="text-4xl font-bold text-shard">
                    {(profile?.shards || 0).toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <p>{totalClaims} recompensas resgatadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Recompensas</h1>
            <p className="text-muted-foreground">
              Use seus Shards para resgatar recompensas
            </p>
          </div>
          <Button onClick={() => { setEditingReward(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Recompensa
          </Button>
        </div>

        {/* Rewards List */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-muted/50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : rewards.length === 0 ? (
          <EmptyState
            icon={Gift}
            title="Nenhuma recompensa ainda"
            description="Crie recompensas para se motivar! Resgate com Shards ganhos em tarefas e hábitos."
            action={
              <Button onClick={() => setFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeira Recompensa
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {rewards.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                onClaim={claimReward}
                onEdit={handleEdit}
                onDelete={deleteReward}
              />
            ))}
          </div>
        )}
      </main>

      <RewardFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingReward(null);
        }}
        reward={editingReward}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

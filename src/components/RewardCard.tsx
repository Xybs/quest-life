import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Gift, Pencil, Trash2, Gem, ShoppingCart } from 'lucide-react';
import type { RewardWithClaims } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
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

interface RewardCardProps {
  reward: RewardWithClaims;
  onClaim: (id: string) => Promise<boolean>;
  onEdit: (reward: RewardWithClaims) => void;
  onDelete: (id: string) => void;
}

export function RewardCard({ reward, onClaim, onEdit, onDelete }: RewardCardProps) {
  const { profile } = useAuth();
  const [claiming, setClaiming] = useState(false);
  
  const canAfford = (profile?.shards || 0) >= reward.shard_cost;

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await onClaim(reward.id);
    } finally {
      setClaiming(false);
    }
  };

  return (
    <Card className={`border-border/50 transition-all ${canAfford ? 'bg-card/50 hover:border-shard/50' : 'bg-muted/30'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Gift className="h-4 w-4 text-shard" />
              <h3 className="font-medium truncate">{reward.title}</h3>
            </div>
            
            {reward.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {reward.description}
              </p>
            )}
            
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-1.5 text-sm font-medium ${canAfford ? 'text-shard' : 'text-muted-foreground'}`}>
                <Gem className="h-4 w-4" />
                <span>{reward.shard_cost}</span>
              </div>
              
              {reward.claims_count > 0 && (
                <span className="text-xs text-muted-foreground">
                  Resgatado {reward.claims_count}x
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant={canAfford ? "default" : "secondary"}
                  disabled={!canAfford || claiming}
                  className={canAfford ? 'bg-shard hover:bg-shard/90 text-shard-foreground' : ''}
                >
                  <ShoppingCart className="h-4 w-4 mr-1.5" />
                  Resgatar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Resgatar recompensa?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Você vai gastar {reward.shard_cost} Shards para resgatar "{reward.title}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClaim}
                    className="bg-shard text-shard-foreground hover:bg-shard/90"
                  >
                    Confirmar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() => onEdit(reward)}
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
                    <AlertDialogTitle>Excluir recompensa?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(reward.id)}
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

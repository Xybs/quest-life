import { useState } from 'react';
import Navigation from '@/components/Navigation';
import { HabitCard } from '@/components/HabitCard';
import { HabitFormDialog } from '@/components/HabitFormDialog';
import EmptyState from '@/components/EmptyState';
import Confetti from '@/components/Confetti';
import { Button } from '@/components/ui/button';
import { Plus, Repeat } from 'lucide-react';
import { useHabits } from '@/hooks/useHabits';
import { useAuth } from '@/contexts/AuthContext';
import type { HabitWithLog, HabitFrequency } from '@/types/database';

export default function Habits() {
  const { habits, loading, createHabit, updateHabit, deleteHabit, incrementHabit } = useHabits();
  const { profile } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitWithLog | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [leveledUp, setLeveledUp] = useState(false);
  
  const isDanoClass = profile?.class === 'Dano';

  const handleIncrement = async (id: string) => {
    const result = await incrementHabit(id);
    if (result?.completed) {
      setLeveledUp(result.leveled_up || false);
      setShowConfetti(true);
    }
  };

  const handleSubmit = async (data: {
    title: string;
    description?: string;
    frequency: HabitFrequency;
    target_count: number;
    xp_reward: number;
  }) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, data);
    } else {
      await createHabit(data);
    }
    setEditingHabit(null);
  };

  const handleEdit = (habit: HabitWithLog) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  const completedToday = habits.filter((h) => h.todayLog?.completed).length;
  const totalHabits = habits.length;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <Confetti 
        active={showConfetti} 
        onComplete={() => setShowConfetti(false)}
      />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Hábitos</h1>
            <p className="text-muted-foreground">
              {completedToday}/{totalHabits} completados hoje
            </p>
          </div>
          <Button 
            onClick={() => { setEditingHabit(null); setFormOpen(true); }}
            className="bg-action-create text-action-create-foreground hover:bg-action-create/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Novo Hábito</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>

        {/* Habits List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-muted/50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : habits.length === 0 ? (
          <EmptyState
            icon={Repeat}
            title="Nenhum hábito ainda"
            description="Crie hábitos para construir rotinas e ganhar XP e Shards diariamente!"
            action={
              <Button onClick={() => setFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Hábito
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onIncrement={handleIncrement}
                onEdit={handleEdit}
                onDelete={deleteHabit}
                isDanoClass={isDanoClass}
              />
            ))}
          </div>
        )}
      </main>

      <HabitFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingHabit(null);
        }}
        habit={editingHabit}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

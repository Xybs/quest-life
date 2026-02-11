import React, { useState } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/contexts/AuthContext';
import { useBase } from '@/hooks/useBase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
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
import { Settings, ChevronUp, ChevronDown, Flame, Castle, User, Swords, RotateCcw } from 'lucide-react';

export function AdminDrawer() {
  const { isAdmin, profile } = useAuth();
  const { base, structures, attributes } = useBase();
  const admin = useAdmin();

  const [isOpen, setIsOpen] = useState(false);

  // Form state
  const [baseLevel, setBaseLevel] = useState('');
  const [campfireLevel, setCampfireLevel] = useState('');
  const [playerLevel, setPlayerLevel] = useState('');
  const [xp, setXp] = useState('');
  const [shards, setShards] = useState('');
  const [hp, setHp] = useState('');
  const [streak, setStreak] = useState('');
  const [strength, setStrength] = useState('');
  const [resilience, setResilience] = useState('');
  const [intellect, setIntellect] = useState('');
  const [focus, setFocus] = useState('');
  const [vitality, setVitality] = useState('');

  // Don't render if not admin
  if (!isAdmin) {
    return null;
  }

  const campfire = structures.find(s => s.structure_key === 'campfire');

  const handleSetBaseLevel = () => {
    const level = parseInt(baseLevel);
    if (level >= 1 && level <= 5) {
      admin.setBaseLevel(level);
      setBaseLevel('');
    }
  };

  const handleSetCampfireLevel = () => {
    const level = parseInt(campfireLevel);
    if (level >= 1 && level <= 5) {
      admin.setCampfireLevel(level);
      setCampfireLevel('');
    }
  };

  const handleSetPlayerLevel = () => {
    const level = parseInt(playerLevel);
    if (level >= 1) {
      admin.setPlayerLevel(level);
      setPlayerLevel('');
    }
  };

  const handleSetXp = () => {
    const value = parseInt(xp);
    if (value >= 0) {
      admin.setXp(value);
      setXp('');
    }
  };

  const handleSetShards = () => {
    const value = parseInt(shards);
    if (value >= 0) {
      admin.setShards(value);
      setShards('');
    }
  };

  const handleSetHp = () => {
    const value = parseInt(hp);
    if (value >= 0) {
      admin.setHp(value);
      setHp('');
    }
  };

  const handleSetStreak = () => {
    const value = parseInt(streak);
    if (value >= 0) {
      admin.setStreak(value);
      setStreak('');
    }
  };

  const handleSetAttributes = () => {
    admin.setAttributes({
      strength: strength ? parseInt(strength) : undefined,
      resilience: resilience ? parseInt(resilience) : undefined,
      intellect: intellect ? parseInt(intellect) : undefined,
      focus: focus ? parseInt(focus) : undefined,
      vitality: vitality ? parseInt(vitality) : undefined,
    });
    setStrength('');
    setResilience('');
    setIntellect('');
    setFocus('');
    setVitality('');
  };

  return (
    <div className="fixed bottom-0 right-4 z-50 w-80">
      {/* Tab button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-t-lg font-medium text-sm hover:bg-destructive/90 transition-colors"
      >
        <Settings className="w-4 h-4" />
        Admin
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>

      {/* Drawer content */}
      {isOpen && (
        <div className="bg-card border border-border rounded-tl-lg shadow-xl">
          <ScrollArea className="h-96">
            <div className="p-4">
              <Tabs defaultValue="base" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4">
                  <TabsTrigger value="base" className="text-xs">
                    <Castle className="w-3 h-3" />
                  </TabsTrigger>
                  <TabsTrigger value="player" className="text-xs">
                    <User className="w-3 h-3" />
                  </TabsTrigger>
                  <TabsTrigger value="attributes" className="text-xs">
                    <Swords className="w-3 h-3" />
                  </TabsTrigger>
                  <TabsTrigger value="danger" className="text-xs">
                    <RotateCcw className="w-3 h-3" />
                  </TabsTrigger>
                </TabsList>

                {/* Base & Structures Tab */}
                <TabsContent value="base" className="space-y-4">
                  <div className="text-xs text-muted-foreground mb-2">
                    Base atual: Nível {base?.level ?? 1}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Nível da Base (1-5)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="5"
                        value={baseLevel}
                        onChange={(e) => setBaseLevel(e.target.value)}
                        placeholder={String(base?.level ?? 1)}
                        className="h-8 text-sm"
                      />
                      <Button size="sm" onClick={handleSetBaseLevel} disabled={admin.loading}>
                        Set
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="text-xs text-muted-foreground mb-2">
                    Fogueira: Nível {campfire?.level ?? 1} ({campfire?.is_active ? 'Ativa' : 'Inativa'})
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Nível da Fogueira (1-5)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="5"
                        value={campfireLevel}
                        onChange={(e) => setCampfireLevel(e.target.value)}
                        placeholder={String(campfire?.level ?? 1)}
                        className="h-8 text-sm"
                      />
                      <Button size="sm" onClick={handleSetCampfireLevel} disabled={admin.loading}>
                        Set
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Fogueira Ativa</Label>
                    <Switch
                      checked={campfire?.is_active ?? false}
                      onCheckedChange={(checked) => admin.setCampfireActive(checked)}
                      disabled={admin.loading}
                    />
                  </div>
                </TabsContent>

                {/* Player Stats Tab */}
                <TabsContent value="player" className="space-y-4">
                  <div className="text-xs text-muted-foreground mb-2">
                    Jogador: Nível {profile?.level ?? 1} | XP: {profile?.xp ?? 0} | HP: {profile?.hp ?? 50}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Nível do Jogador</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        value={playerLevel}
                        onChange={(e) => setPlayerLevel(e.target.value)}
                        placeholder={String(profile?.level ?? 1)}
                        className="h-8 text-sm"
                      />
                      <Button size="sm" onClick={handleSetPlayerLevel} disabled={admin.loading}>
                        Set
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">XP</Label>
                      <div className="flex gap-1">
                        <Input
                          type="number"
                          min="0"
                          value={xp}
                          onChange={(e) => setXp(e.target.value)}
                          placeholder={String(profile?.xp ?? 0)}
                          className="h-8 text-sm"
                        />
                        <Button size="sm" className="px-2" onClick={handleSetXp} disabled={admin.loading}>
                          Set
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">HP</Label>
                      <div className="flex gap-1">
                        <Input
                          type="number"
                          min="0"
                          value={hp}
                          onChange={(e) => setHp(e.target.value)}
                          placeholder={String(profile?.hp ?? 50)}
                          className="h-8 text-sm"
                        />
                        <Button size="sm" className="px-2" onClick={handleSetHp} disabled={admin.loading}>
                          Set
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Fragmentos</Label>
                      <div className="flex gap-1">
                        <Input
                          type="number"
                          min="0"
                          value={shards}
                          onChange={(e) => setShards(e.target.value)}
                          placeholder={String(profile?.shards ?? 0)}
                          className="h-8 text-sm"
                        />
                        <Button size="sm" className="px-2" onClick={handleSetShards} disabled={admin.loading}>
                          Set
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Streak</Label>
                      <div className="flex gap-1">
                        <Input
                          type="number"
                          min="0"
                          value={streak}
                          onChange={(e) => setStreak(e.target.value)}
                          placeholder={String(profile?.current_streak ?? 0)}
                          className="h-8 text-sm"
                        />
                        <Button size="sm" className="px-2" onClick={handleSetStreak} disabled={admin.loading}>
                          Set
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label className="text-xs">Classe ({profile?.class ?? 'Nenhuma'})</Label>
                    <Select
                      value={profile?.class ?? ''}
                      onValueChange={(value) => admin.setClass(value as 'Curador' | 'Tank' | 'Dano')}
                      disabled={admin.loading}
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Curador">Curador</SelectItem>
                        <SelectItem value="Tank">Tank</SelectItem>
                        <SelectItem value="Dano">Dano</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Escudo Ativo</Label>
                    <Switch
                      checked={profile?.shield_active ?? false}
                      onCheckedChange={(checked) => admin.setShield(checked)}
                      disabled={admin.loading}
                    />
                  </div>
                </TabsContent>

                {/* Attributes Tab */}
                <TabsContent value="attributes" className="space-y-4">
                  <div className="text-xs text-muted-foreground mb-2">
                    Deixe vazio para manter o valor atual
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Força ({attributes?.strength ?? 0})</Label>
                      <Input
                        type="number"
                        min="0"
                        value={strength}
                        onChange={(e) => setStrength(e.target.value)}
                        placeholder={String(attributes?.strength ?? 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Resistência ({attributes?.resilience ?? 0})</Label>
                      <Input
                        type="number"
                        min="0"
                        value={resilience}
                        onChange={(e) => setResilience(e.target.value)}
                        placeholder={String(attributes?.resilience ?? 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Intelecto ({attributes?.intellect ?? 0})</Label>
                      <Input
                        type="number"
                        min="0"
                        value={intellect}
                        onChange={(e) => setIntellect(e.target.value)}
                        placeholder={String(attributes?.intellect ?? 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Foco ({attributes?.focus ?? 0})</Label>
                      <Input
                        type="number"
                        min="0"
                        value={focus}
                        onChange={(e) => setFocus(e.target.value)}
                        placeholder={String(attributes?.focus ?? 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Vitalidade ({attributes?.vitality ?? 0})</Label>
                      <Input
                        type="number"
                        min="0"
                        value={vitality}
                        onChange={(e) => setVitality(e.target.value)}
                        placeholder={String(attributes?.vitality ?? 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="w-full"
                    onClick={handleSetAttributes}
                    disabled={admin.loading}
                  >
                    Aplicar Atributos
                  </Button>
                </TabsContent>

                {/* Danger Zone Tab */}
                <TabsContent value="danger" className="space-y-4">
                  <div className="text-xs text-destructive mb-2">
                    Zona de perigo - ações irreversíveis
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm" className="w-full">
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Resetar Todo Progresso
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação irá resetar TODO o seu progresso:
                          <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>Nível, XP, HP, Fragmentos → valores iniciais</li>
                            <li>Streak → 0</li>
                            <li>Base e Fogueira → Nível 1</li>
                            <li>Atributos → todos zerados</li>
                            <li>Tarefas → todas pendentes novamente</li>
                            <li>Hábitos → logs deletados</li>
                            <li>Histórico de XP → deletado</li>
                            <li>Recompensas resgatadas → deletadas</li>
                          </ul>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => admin.resetProgress()}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Resetar Tudo
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <Separator />

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => admin.invalidateAll()}
                  >
                    Recarregar Todos os Dados
                  </Button>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}

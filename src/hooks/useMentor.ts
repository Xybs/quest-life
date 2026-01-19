import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useBase } from './useBase';

export interface NpcState {
  user_id: string;
  mentor_stage: number;
  last_interaction_at: string | null;
  updated_at: string;
}

export interface MentorLogEntry {
  id: string;
  user_id: string;
  message_key: string;
  message_content: string;
  shown_at: string;
}

export interface MentorMessage {
  key: string;
  title: string;
  content: string;
  stage?: number;
}

// Proactive stage messages
export const MENTOR_STAGES: Record<number, MentorMessage> = {
  1: {
    key: 'stage_1_first_contact',
    title: 'Primeiro Contato',
    content: 'Todo caminho começa com um lugar para descansar.\n\nEste é o seu Acampamento.\n\nEnquanto você retorna todos os dias, a Fogueira se fortalece.',
    stage: 1
  },
  2: {
    key: 'stage_2_streak_awareness',
    title: 'A Força da Constância',
    content: 'Voltar todos os dias cria algo invisível: Resistência.\n\nNão é sobre força, é sobre constância.',
    stage: 2
  },
  3: {
    key: 'stage_3_attributes',
    title: 'Você Está Mudando',
    content: 'Você está mudando.\n\nEsses atributos não sobem por escolha.\n\nEles refletem o que você pratica.',
    stage: 3
  },
  4: {
    key: 'stage_4_base_evolution',
    title: 'A Fogueira Cresce',
    content: 'A Fogueira responde ao seu esforço.\n\nQuando a base cresce, o mundo reage.',
    stage: 4
  },
  5: {
    key: 'stage_5_long_term',
    title: 'Visão de Longo Prazo',
    content: 'O que você constrói aqui não é um jogo.\n\nÉ um reflexo.\n\nDesafios maiores surgirão.',
    stage: 5
  }
};

// Contextual help explanations
export const MENTOR_HELP: Record<string, MentorMessage> = {
  base: {
    key: 'help_base',
    title: 'O Acampamento',
    content: 'O Acampamento é seu refúgio. É onde suas conquistas se manifestam no mundo.\n\nCada estrutura que você ergue aqui conta uma história — a história do seu progresso.'
  },
  campfire: {
    key: 'help_campfire',
    title: 'A Fogueira do Descanso',
    content: 'A Fogueira cresce com sua consistência.\n\nQuanto mais dias seguidos você retorna, mais forte ela se torna.\n\nNível 2 traz bônus de XP. Nível 3, uma bênção semanal de Resistência.'
  },
  streak: {
    key: 'help_streak',
    title: 'Sequência de Dias',
    content: 'O streak representa sua disciplina.\n\nNão é velocidade que conta — é presença.\n\nComplete todas as tarefas diárias antes da meia-noite para manter a chama viva.'
  },
  attributes: {
    key: 'help_attributes',
    title: 'Seus Atributos',
    content: 'Atributos não são escolhidos — são conquistados.\n\nEles refletem suas ações reais.\n\nCada marco alcançado molda quem você está se tornando.'
  },
  strength: {
    key: 'help_strength',
    title: 'Força',
    content: 'Força cresce quando você realiza tarefas de Força.\n\nA cada 5 dias completando atividades físicas ou desafiadoras, você ganha +1 Força.\n\nEla não nasce da pressa.'
  },
  resilience: {
    key: 'help_resilience',
    title: 'Resistência',
    content: 'Resistência cresce quando você retorna mesmo sem vontade.\n\nAos 7 dias de streak, +1. Aos 21, +1 novamente.\n\nEla não nasce da pressa.'
  },
  intellect: {
    key: 'help_intellect',
    title: 'Intelecto',
    content: 'Intelecto reflete seu compromisso com o aprendizado.\n\nA cada 5 dias completando tarefas de Intelecto, você cresce.\n\nO conhecimento se acumula silenciosamente.'
  },
  focus: {
    key: 'help_focus',
    title: 'Foco',
    content: 'Foco vem da conclusão consistente.\n\nComplete 80% das suas tarefas semanais para fortalecer esta virtude.\n\nDistração é o inimigo invisível.'
  },
  vitality: {
    key: 'help_vitality',
    title: 'Vitalidade',
    content: 'Vitalidade representa seu cuidado consigo mesmo.\n\nA cada 5 dias com hábitos de Vitalidade, ela aumenta.\n\nO corpo lembra do que você faz por ele.'
  },
  xp: {
    key: 'help_xp',
    title: 'Experiência',
    content: 'XP é a medida do seu esforço acumulado.\n\nCada tarefa, cada hábito completado adiciona à sua jornada.\n\nO nível é apenas um reflexo de tudo que você já fez.'
  },
  shards: {
    key: 'help_shards',
    title: 'Shards',
    content: 'Shards são a recompensa tangível do seu trabalho.\n\nUse-os para resgatar as recompensas que você mesmo criou.\n\nO valor deles é o valor que você dá ao seu próprio esforço.'
  },
  hp: {
    key: 'help_hp',
    title: 'Pontos de Vida',
    content: 'Sua vida representa as consequências.\n\nTarefas negligenciadas drenam sua saúde.\n\nSe chegar a zero, você perde XP e Shards.\n\nMas sempre pode recomeçar.'
  },
  classes: {
    key: 'help_classes',
    title: 'Classes',
    content: 'Sua classe define seu estilo de jornada.\n\nDano ganha XP extra. Tank protege o streak. Healer restaura a vida.\n\nEscolha com sabedoria — ela pode ser mudada, mas não sem custo.'
  }
};

export const useMentor = () => {
  const { user, profile } = useAuth();
  const { structures, attributes } = useBase();
  const [npcState, setNpcState] = useState<NpcState | null>(null);
  const [mentorLog, setMentorLog] = useState<MentorLogEntry[]>([]);
  const [pendingMessage, setPendingMessage] = useState<MentorMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch NPC state and log
  const fetchMentorData = useCallback(async () => {
    if (!user) return;

    try {
      // Fetch NPC state
      const { data: stateData, error: stateError } = await supabase
        .from('npc_state')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (stateError && stateError.code !== 'PGRST116') throw stateError;

      if (!stateData) {
        // Create initial state
        const { data: newState, error: insertError } = await supabase
          .from('npc_state')
          .insert({ user_id: user.id, mentor_stage: 1 })
          .select()
          .single();

        if (insertError) throw insertError;
        setNpcState(newState);
      } else {
        setNpcState(stateData);
      }

      // Fetch mentor log
      const { data: logData, error: logError } = await supabase
        .from('mentor_log')
        .select('*')
        .eq('user_id', user.id)
        .order('shown_at', { ascending: false });

      if (logError) throw logError;
      setMentorLog(logData || []);
    } catch (error) {
      console.error('Error fetching mentor data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchMentorData();
  }, [fetchMentorData]);

  // Check if a message has been shown
  const hasShownMessage = useCallback((messageKey: string) => {
    return mentorLog.some(entry => entry.message_key === messageKey);
  }, [mentorLog]);

  // Log a message as shown
  const logMessage = useCallback(async (message: MentorMessage) => {
    if (!user) return;

    try {
      await supabase
        .from('mentor_log')
        .insert({
          user_id: user.id,
          message_key: message.key,
          message_content: message.content
        });

      // Refresh log
      await fetchMentorData();
    } catch (error) {
      console.error('Error logging mentor message:', error);
    }
  }, [user, fetchMentorData]);

  // Update mentor stage
  const updateStage = useCallback(async (newStage: number) => {
    if (!user || !npcState || newStage <= npcState.mentor_stage) return;

    try {
      await supabase
        .from('npc_state')
        .update({ 
          mentor_stage: newStage, 
          last_interaction_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      setNpcState(prev => prev ? { ...prev, mentor_stage: newStage } : null);
    } catch (error) {
      console.error('Error updating mentor stage:', error);
    }
  }, [user, npcState]);

  // Check for proactive messages based on triggers
  const checkProactiveMessage = useCallback(() => {
    if (!npcState || !profile) return null;

    const currentStage = npcState.mentor_stage;
    const currentStreak = profile.current_streak ?? 0;
    const campfire = structures?.find(s => s.structure_key === 'campfire');
    const hasAttributeAbove1 = attributes && (
      attributes.strength > 1 || 
      attributes.resilience > 1 || 
      attributes.intellect > 1 || 
      attributes.focus > 1 || 
      attributes.vitality > 1
    );
    const hasAttributeAbove3 = attributes && (
      attributes.strength >= 3 || 
      attributes.resilience >= 3 || 
      attributes.intellect >= 3 || 
      attributes.focus >= 3 || 
      attributes.vitality >= 3
    );

    // Stage 1 - First Contact (first login)
    if (currentStage === 1) {
      const stageMessage = MENTOR_STAGES[1];
      if (!hasShownMessage(stageMessage.key)) {
        return stageMessage;
      }
    }

    // Stage 2 - Streak >= 3
    if (currentStage <= 2 && currentStreak >= 3) {
      const stageMessage = MENTOR_STAGES[2];
      if (!hasShownMessage(stageMessage.key)) {
        return stageMessage;
      }
    }

    // Stage 3 - Any attribute > 1
    if (currentStage <= 3 && hasAttributeAbove1) {
      const stageMessage = MENTOR_STAGES[3];
      if (!hasShownMessage(stageMessage.key)) {
        return stageMessage;
      }
    }

    // Stage 4 - Campfire level 2
    if (currentStage <= 4 && campfire && campfire.level >= 2) {
      const stageMessage = MENTOR_STAGES[4];
      if (!hasShownMessage(stageMessage.key)) {
        return stageMessage;
      }
    }

    // Stage 5 - Streak >= 7 OR any attribute >= 3
    if (currentStage <= 5 && (currentStreak >= 7 || hasAttributeAbove3)) {
      const stageMessage = MENTOR_STAGES[5];
      if (!hasShownMessage(stageMessage.key)) {
        return stageMessage;
      }
    }

    return null;
  }, [npcState, profile, structures, attributes, hasShownMessage]);

  // Acknowledge a proactive message
  const acknowledgeMessage = useCallback(async (message: MentorMessage) => {
    await logMessage(message);
    if (message.stage && message.stage > (npcState?.mentor_stage ?? 1)) {
      await updateStage(message.stage);
    }
    setPendingMessage(null);
  }, [logMessage, updateStage, npcState]);

  // Get contextual help
  const getHelpMessage = useCallback((topic: string): MentorMessage | null => {
    return MENTOR_HELP[topic] || null;
  }, []);

  // Request help for a topic
  const requestHelp = useCallback(async (topic: string) => {
    const message = getHelpMessage(topic);
    if (message && !hasShownMessage(message.key)) {
      await logMessage(message);
    }
    return message;
  }, [getHelpMessage, hasShownMessage, logMessage]);

  // Check for pending proactive messages
  useEffect(() => {
    if (!isLoading && npcState && profile) {
      const message = checkProactiveMessage();
      if (message) {
        setPendingMessage(message);
      }
    }
  }, [isLoading, npcState, profile, checkProactiveMessage]);

  return {
    npcState,
    mentorLog,
    pendingMessage,
    isLoading,
    acknowledgeMessage,
    getHelpMessage,
    requestHelp,
    hasShownMessage,
    MENTOR_HELP,
    MENTOR_STAGES
  };
};

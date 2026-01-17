import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { WeeklySummary } from '@/types/database';

export const useWeeklySummary = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<WeeklySummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.rpc('get_weekly_summary');
      
      if (error) {
        console.error('Error fetching weekly summary:', error);
        return;
      }
      
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        setSummary(data as unknown as WeeklySummary);
      }
    } catch (error) {
      console.error('Error fetching weekly summary:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { summary, loading, refetch: fetchSummary };
};

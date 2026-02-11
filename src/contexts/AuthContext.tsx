import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/types/database';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    if (error) {
      // Sanitize error logging - only log error code
      console.error('Error fetching profile:', error.code || 'UNKNOWN_ERROR');
      return null;
    }
    return data as Profile | null;
  };

  const refreshProfile = async () => {
    if (user) {
      const profileData = await fetchProfile(user.id);
      setProfile(profileData);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Defer profile fetch with setTimeout to avoid deadlock
        if (session?.user) {
          setTimeout(async () => {
            const profileData = await fetchProfile(session.user.id);
            setProfile(profileData);
            setLoading(false);
          }, 0);
        } else {
          setProfile(null);
          setLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchProfile(session.user.id).then((profileData) => {
          setProfile(profileData);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      return { error };
    }

    // Create profile after signup (using upsert to handle re-registration)
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          name: name,
          current_streak: 0,
          longest_streak: 0,
          hp: 50,
          shield_active: true, // Start with shield available
        }, { onConflict: 'id' });

      if (profileError) {
        console.error('Error creating profile:', profileError.code || 'UNKNOWN_ERROR');
        return { error: profileError };
      }

      // Create default avatar for user (using upsert to handle re-registration)
      const { error: avatarError } = await supabase
        .from('avatar')
        .upsert({
          user_id: data.user.id,
          gender: 'Masculino',
          base_id: 'base_m_01',
          hair_id: 'hair_m_01',
          top_id: 'top_01',
          bottom_id: 'pants_01',
          boots_id: 'boots_01',
          palette_skin: 'skin_01',
          palette_top: 'top_pal_01',
          palette_bottom: 'bottom_pal_01',
          palette_boots: 'boots_pal_01',
          background_color: '#0ea5e9',
        }, { onConflict: 'user_id' });

      if (avatarError) {
        console.error('Error creating avatar:', avatarError.code || 'UNKNOWN_ERROR');
      }

      // Create sample tasks
      await supabase.from('tasks').insert([
        { title: 'Beber 2L de água', type: 'Diária' as const, difficulty: 'Fácil' as const, xp_reward: 10, user_id: data.user.id },
        { title: 'Treinar 30 min', type: 'Diária' as const, difficulty: 'Média' as const, xp_reward: 25, user_id: data.user.id },
        { title: 'Ler 10 páginas', type: 'Diária' as const, difficulty: 'Fácil' as const, xp_reward: 10, user_id: data.user.id },
      ]);
    }

    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error };
    }

    // Check if user is blocked
    if (data.user) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('blocked')
        .eq('id', data.user.id)
        .single();

      if (profileError) {
        console.error('Error checking blocked status:', profileError.code || 'UNKNOWN_ERROR');
      }

      if (profileData?.blocked) {
        // Sign out the blocked user immediately
        await supabase.auth.signOut();
        return { 
          error: new Error('PAYMENT_DECLINED') 
        };
      }
    }

    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const isAdmin = profile?.is_admin ?? false;

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      loading,
      isAdmin,
      signUp,
      signIn,
      signOut,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

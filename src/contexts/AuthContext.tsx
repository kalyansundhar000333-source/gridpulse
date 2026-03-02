import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(false);
    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      });
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
      });
      return () => subscription.unsubscribe();
    } catch (e) {
      console.warn('Supabase auth not available:', e);
    }
  }, []);

  const signIn = async (email: string, _password?: string) => {
    if (email === 'demo@gridpulse.ai') {
      localStorage.setItem('demo_session', 'true');
      setUser({
        id: 'demo-user-id',
        email: 'demo@gridpulse.com',
        app_metadata: {},
        user_metadata: { display_name: 'Demo Operator' },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as any);
      navigate('/');
      return;
    }
    try {
      await supabase.auth.signInWithPassword({ email, password: _password || '' });
    } catch (e) {
      console.error('Sign in error:', e);
    }
  };

  const signOut = async () => {
    if (localStorage.getItem('demo_session')) {
      localStorage.removeItem('demo_session');
      setUser(null);
      navigate('/auth');
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error('Sign out error:', e);
    }
    navigate('/auth');
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

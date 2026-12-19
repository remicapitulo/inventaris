import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';

export interface AppUser {
  id: string | null;
  authUserId: string;
  email: string;
  name: string;
  role: string;
  username: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  currentUser: AppUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

async function buildAppUser(authUser: User): Promise<AppUser> {
  const email = authUser.email || '';
  const meta = authUser.user_metadata || {};

  // Try matching by auth_user_id first (after running the migration SQL).
  const byAuthId = await supabase
    .from('users_app')
    .select('id, username, name, role')
    .eq('auth_user_id', authUser.id)
    .maybeSingle();

  if (byAuthId.data) {
    return {
      id: byAuthId.data.id,
      authUserId: authUser.id,
      email,
      name: byAuthId.data.name || meta.name || email,
      role: byAuthId.data.role || meta.role || 'Tata Usaha',
      username: byAuthId.data.username || meta.username || email,
    };
  }

  // Fallback: match by email if admin added email to existing users_app rows.
  if (email) {
    const byEmail = await supabase
      .from('users_app')
      .select('id, username, name, role')
      .eq('email', email)
      .maybeSingle();

    if (byEmail.data) {
      return {
        id: byEmail.data.id,
        authUserId: authUser.id,
        email,
        name: byEmail.data.name || meta.name || email,
        role: byEmail.data.role || meta.role || 'Tata Usaha',
        username: byEmail.data.username || meta.username || email,
      };
    }
  }

  // Safe default fallback if profile row has not been linked yet.
  // Never default an unknown profile to Administrator.
  return {
    id: null,
    authUserId: authUser.id,
    email,
    name: meta.name || email || 'Pengguna',
    role: meta.role === 'Administrator' ? 'Tata Usaha' : meta.role || 'Tata Usaha',
    username: meta.username || email.split('@')[0] || '',
  };
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setIsAuthenticated(false);
      setCurrentUser(null);
      return;
    }
    const profile = await buildAppUser(authUser);
    setCurrentUser(profile);
    setIsAuthenticated(true);
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (active) {
          await applySession(session?.user ?? null);
        }
      } catch (error) {
        console.error('Error getting session:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setCurrentUser(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        // Defer profile query to avoid deadlocking inside Supabase auth state callback.
        setTimeout(() => {
          if (active) {
            void applySession(session?.user ?? null);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [applySession]);

  const login = async (email: string, password: string): Promise<boolean> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast({
        title: 'Login Gagal',
        description: 'Email dan password wajib diisi.',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        toast({
          title: 'Login Gagal',
          description:
            error?.message === 'Invalid login credentials'
              ? 'Email atau password salah.'
              : error?.message || 'Gagal masuk ke akun Anda.',
          variant: 'destructive',
        });
        return false;
      }

      await applySession(data.user);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat login.',
        variant: 'destructive',
      });
      return false;
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: 'Error',
        description: 'Gagal logout: ' + error.message,
        variant: 'destructive',
      });
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const value: AuthContextType = {
    isAuthenticated,
    currentUser,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

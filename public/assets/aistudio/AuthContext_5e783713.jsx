import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setIsAuthenticated(true);
          setCurrentUser(session.user.user_metadata);
        }
      } catch (error) {
        console.error("Error getting session:", error);
      } finally {
        setLoading(false);
      }
    };

    const storedSession = localStorage.getItem('siminsa_auth_session');
    if (storedSession) {
      try {
        const mockSession = JSON.parse(storedSession);
        setIsAuthenticated(true);
        setCurrentUser(mockSession.user.user_metadata);
        setLoading(false);
      } catch (error) {
        console.error("Error parsing stored session:", error);
        localStorage.removeItem('siminsa_auth_session');
        getSession(); 
      }
    } else {
      getSession();
    }
    

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN') {
          setIsAuthenticated(true);
          setCurrentUser(session.user.user_metadata);
          localStorage.setItem('siminsa_auth_session', JSON.stringify(session));
        }
        if (event === 'SIGNED_OUT') {
          setIsAuthenticated(false);
          setCurrentUser(null);
          localStorage.removeItem('siminsa_auth_session');
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = async (username, password) => {
    try {
      const { data, error } = await supabase
        .from('users_app')
        .select('*')
        .eq('username', username)
        .single();

      if (error || !data) {
        toast({
          title: "Login Gagal",
          description: "Username tidak ditemukan.",
          variant: "destructive",
        });
        return false;
      }
      
      if (data.password !== password) {
        toast({
          title: "Login Gagal",
          description: "Password salah.",
          variant: "destructive",
        });
        return false;
      }

      const mockSession = {
        user: {
          id: data.id,
          email: `${data.username}@siminsa.com`, 
          user_metadata: {
            name: data.name,
            role: data.role,
            username: data.username,
          }
        }
      };
      
      setIsAuthenticated(true);
      setCurrentUser(mockSession.user.user_metadata);
      localStorage.setItem('siminsa_auth_session', JSON.stringify(mockSession));

      return true;
    } catch (err) {
      console.error("Login error:", err);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat login.",
        variant: "destructive",
      });
      return false;
    }
  };
  
  const logout = async () => {
    localStorage.removeItem('siminsa_auth_session');
    setIsAuthenticated(false);
    setCurrentUser(null);
    // If using real Supabase Auth, uncomment this:
    // const { error } = await supabase.auth.signOut();
    // if (error) {
    //   console.error('Error logging out:', error);
    //   toast({
    //     title: "Error",
    //     description: "Gagal logout.",
    //     variant: "destructive",
    //   });
    // }
  };


  const value = {
    isAuthenticated,
    currentUser,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
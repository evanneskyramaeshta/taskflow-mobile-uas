import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../config/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const signupSessionPending = useRef(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Unable to restore Supabase session:', error.message);
      if (active) {
        setSession(data?.session || null);
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Unable to restore Supabase session:', error.message);
      if (active) setLoading(false);
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_IN' && signupSessionPending.current) return;
      if (event === 'SIGNED_OUT' && signupSessionPending.current) signupSessionPending.current = false;
      setSession(nextSession);
      setLoading(false);
    });
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function signUpForLogin(credentials) {
    signupSessionPending.current = true;
    try {
      const result = await supabase.auth.signUp(credentials);
      if (result.error || !result.data.session) {
        signupSessionPending.current = false;
        return result;
      }

      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
      signupSessionPending.current = false;
      return result;
    } catch (error) {
      signupSessionPending.current = false;
      throw error;
    }
  }

  return (
    <AuthContext.Provider value={{ session, user: session?.user || null, loading, signUpForLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

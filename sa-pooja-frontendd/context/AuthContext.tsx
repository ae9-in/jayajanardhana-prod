import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { User, UserRole } from '../types';

export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string, name: string, contact?: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Map Supabase session user to our User type
   * Ensures user is never undefined after successful auth
   */
  // Extract user mapping to be reusable
  const mapSessionToUser = (sessionUser: SupabaseUser): User => {
    return {
      id: sessionUser.id,
      email: sessionUser.email || '',
      name: sessionUser.user_metadata?.name || '',
      role: UserRole.USER,
      joinedAt: sessionUser.created_at || new Date().toISOString()
    };
  };

  useEffect(() => {
    let mounted = true;

    // Initialize auth state
    const initializeAuth = async () => {
      try {
        console.log('[AuthContext] initializeAuth: Starting');
        const { data: { session: currentSession } } = await supabase.auth.getSession();

        if (!mounted) return;

        if (currentSession?.user) {
          console.log('[AuthContext] Session found:', currentSession.user.email);
          setSession(currentSession);

          // 1. IMMEDIATELY set minimal user from session
          const minimalUser = mapSessionToUser(currentSession.user);
          setUser(minimalUser);

          // 2. Load profile in background (non-blocking)
          loadUserProfile(currentSession.user.id);
        } else {
          console.log('[AuthContext] No session found');
          setSession(null);
          setUser(null);
        }
      } catch (error) {
        console.error('[AuthContext] Error initializing auth:', error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log(`[AuthContext] Auth event: ${event}`);

      if (!mounted) return;

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setSession(currentSession);

        if (currentSession?.user) {
          // 1. Update user state immediately
          const minimalUser = mapSessionToUser(currentSession.user);
          setUser(prev => ({ ...minimalUser, ...prev })); // Keep existing data if any

          // 2. Refresh profile data
          loadUserProfile(currentSession.user.id);
        }
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('[AuthContext] Profile fetch warning:', error.message);
        return;
      }

      if (data) {
        console.log('[AuthContext] Profile loaded for:', userId);
        setUser(prev => {
          if (!prev || prev.id !== userId) return prev; // Don't update if user changed

          return {
            ...prev,
            name: data.full_name || prev.name,
            role: (data.role as UserRole) || prev.role,
            referralCode: data.referral_code,
            contact: data.contact,
          };
        });
      }
    } catch (error) {
      console.warn('[AuthContext] loadUserProfile error:', error);
    }
  };

  const signUp = async (email: string, password: string, name: string, contact?: string) => {
    try {
      console.log('[AuthContext] signUp: Creating user with email:', email);

      // Step 1: Create Supabase auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password
      });

      if (authError) {
        console.error('[AuthContext] signUp auth error:', authError.message);
        return { error: authError.message };
      }

      if (!authData.user) {
        return { error: 'Failed to create account' };
      }

      console.log('[AuthContext] Auth user created, profile will be created by listener');

      // Step 2: Create user profile in profiles table (non-blocking)
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: authData.user.email || email,
          full_name: name,
          contact: contact || null,
          role: 'AFFILIATE',
          referral_code: 'JAN-' + Math.random().toString(36).substr(2, 4).toUpperCase()
        });

      if (profileError) {
        console.warn('[AuthContext] Profile creation error (non-fatal):', profileError);
        // Don't return error - user is still authenticated
      }

      return {};

    } catch (error) {
      console.error('[AuthContext] SignUp error:', error);
      return { error: (error as Error).message };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('[AuthContext] signIn attempt for:', email);

      // Step 1: Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      // Step 2: Return error if auth failed
      if (error) {
        console.error('[AuthContext] signInWithPassword error:', error.message);
        return { error: error.message };
      }

      // Step 3: Ensure user exists
      if (!data.user || !data.session) {
        console.error('[AuthContext] signInWithPassword succeeded but no user/session');
        return { error: 'Failed to sign in' };
      }

      console.log('[AuthContext] signInWithPassword successful, listener will handle user state');

      // onAuthStateChange listener will automatically fire and update user state
      return {};
    } catch (error) {
      console.error('[AuthContext] signIn exception:', error);
      return { error: (error as Error).message };
    }
  };

  const signOut = async () => {
    try {
      console.log('[AuthContext] signOut called');
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('[AuthContext] Error signing out:', error);
    }
  };

  const value: AuthContextType = {
    session,
    user,
    isLoading,
    signUp,
    signIn,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

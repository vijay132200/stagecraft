import * as React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient.js';
import {
  signUpWithEmail,
  signInWithEmail,
  signOut,
  getCurrentUser,
  trackEvent,
  DatabaseUser
} from '@shared/supabaseIntegration';

interface AuthContextValue {
  user: SupabaseUser | null;
  profile: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    email: string;
    password: string;
    name: string;
    role: 'admin' | 'expert' | 'client';
    phone?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<DatabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  // Check for existing session on mount
  useEffect(() => {
    let isMounted = true; // Track if component is still mounted

    const initializeAuth = async () => {
      try {
        const result = await getCurrentUser();
        if (isMounted && result.success) {
          setUser(result.user);
          setProfile(result.profile);
        }
      } catch (error) {
        if (isMounted) {
          console.warn('Auth initialization failed:', error);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) return; // Prevent state updates after unmount

        try {
          if (event === 'SIGNED_IN' && session?.user) {
            setUser(session.user);

            // Get user profile with error handling
            try {
              const { data: profile, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

              if (isMounted) {
                if (error && !error.message.includes('No rows')) {
                  console.warn('Profile fetch error:', error);
                }
                setProfile(profile || null);
              }
            } catch (profileError) {
              if (isMounted) {
                console.warn('Failed to fetch user profile:', profileError);
                setProfile(null);
              }
            }

            // Track sign in (with safe error handling) - non-blocking
            if (isMounted) {
              trackEvent('user_signed_in', { userId: session.user.id }).catch(() => {
                // Silent fail for tracking
              });
            }
          } else if (event === 'SIGNED_OUT') {
            if (isMounted) {
              setUser(null);
              setProfile(null);
              // Track sign out (with safe error handling) - non-blocking
              trackEvent('user_signed_out').catch(() => {
                // Silent fail for tracking
              });
            }
          }
        } catch (error) {
          if (isMounted) {
            console.warn('Auth state change error:', error);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      }
    );

    return () => {
      isMounted = false; // Mark as unmounted
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    let isCancelled = false;

    try {
      setIsLoading(true);
      const result = await signInWithEmail(email, password);

      if (isCancelled) return { success: false, error: 'Operation cancelled' };

      if (result.success && result.user) {
        setUser(result.user);
        setProfile(result.profile);
        // Track login - non-blocking
        trackEvent('user_login', { userId: result.user.id }).catch(() => {
          // Silent fail for tracking
        });
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      if (isCancelled) return { success: false, error: 'Operation cancelled' };
      return { success: false, error: error.message || 'Login failed' };
    } finally {
      if (!isCancelled) {
        setIsLoading(false);
      }
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    name: string;
    role: 'admin' | 'expert' | 'client';
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    let isCancelled = false;

    try {
      setIsLoading(true);
      const result = await signUpWithEmail(data.email, data.password, {
        name: data.name,
        role: data.role,
        phone: data.phone
      });

      if (isCancelled) return { success: false, error: 'Operation cancelled' };

      if (result.success && result.user) {
        setUser(result.user);
        setProfile(result.profile);

        // Track registration - non-blocking
        trackEvent('user_register', { userId: result.user.id, role: data.role }).catch(() => {
          // Silent fail for tracking
        });

        if (result.needsEmailVerification) {
          return {
            success: true,
            error: 'Please check your email to verify your account before signing in.'
          };
        }

        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      if (isCancelled) return { success: false, error: 'Operation cancelled' };
      return { success: false, error: error.message || 'Registration failed' };
    } finally {
      if (!isCancelled) {
        setIsLoading(false);
      }
    }
  };

  const logout = async () => {
    let isCancelled = false;

    try {
      setIsLoading(true);
      await signOut();

      if (!isCancelled) {
        setUser(null);
        setProfile(null);
        // Track logout - non-blocking
        trackEvent('user_logout').catch(() => {
          // Silent fail for tracking
        });
      }
    } catch (error) {
      if (!isCancelled) {
        console.error('Logout error:', error);
      }
    } finally {
      if (!isCancelled) {
        setIsLoading(false);
      }
    }
  };

  const value: AuthContextValue = {
    user,
    profile,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

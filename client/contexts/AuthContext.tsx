// Frictionless Authentication Context - No OTP/Email Verification Required
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient.js';

// Types
interface Profile {
  id: string;
  email: string;
  phone?: string;
  full_name: string;
  avatar_url?: string;
  role: 'client' | 'expert' | 'admin';
  bio?: string;
  location?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  // State
  user: User | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Authentication methods
  signUp: (userData: SignUpData) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  
  // Profile methods
  updateProfile: (updates: Partial<Profile>) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
  
  // Role helpers
  isClient: () => boolean;
  isExpert: () => boolean;
  isAdmin: () => boolean;
}

interface SignUpData {
  email: string;
  password: string;
  full_name: string;
  role: 'client' | 'expert';
  phone?: string;
  location?: string;
}

interface AuthResult {
  success: boolean;
  error?: string;
  data?: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    initializeAuth();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[AUTH] Event:', event, session?.user?.email);
        
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
          await loadProfile(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
        }
        
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const initializeAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        await loadProfile(session.user.id);
      }
    } catch (error) {
      console.error('[AUTH] Error initializing:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('[AUTH] Error loading profile:', error);
        return;
      }

      setProfile(data);
      console.log('[AUTH] Profile loaded:', data);
    } catch (error) {
      console.error('[AUTH] Exception loading profile:', error);
    }
  };

  // Sign up with no email verification required
  const signUp = async (userData: SignUpData): Promise<AuthResult> => {
    try {
      console.log('[AUTH] Starting sign up for:', userData.email);
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        return { success: false, error: 'Please enter a valid email address' };
      }

      // Validate phone format if provided
      if (userData.phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(userData.phone.replace(/\s|-|\(|\)/g, ''))) {
          return { success: false, error: 'Please enter a valid phone number' };
        }
      }

      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            full_name: userData.full_name,
            role: userData.role,
            phone: userData.phone,
            location: userData.location
          },
          emailRedirectTo: undefined // Disable email confirmation
        }
      });

      if (error) {
        console.error('[AUTH] Sign up error:', error);
        return { success: false, error: error.message };
      }

      // Check if user was created and logged in immediately
      if (data.user && data.session) {
        console.log('[AUTH] User signed up and logged in immediately');
        setUser(data.user);
        await loadProfile(data.user.id);
        return { success: true, data };
      } else if (data.user && !data.session) {
        // If user was created but not logged in, try to sign in immediately
        console.log('[AUTH] User created, attempting automatic sign in');
        return await signIn(userData.email, userData.password);
      }

      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] Sign up exception:', error);
      return { success: false, error: error.message || 'Sign up failed' };
    }
  };

  // Sign in
  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    try {
      console.log('[AUTH] Starting sign in for:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('[AUTH] Sign in error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] Sign in successful');
      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] Sign in exception:', error);
      return { success: false, error: error.message || 'Sign in failed' };
    }
  };

  // Sign out
  const signOut = async (): Promise<AuthResult> => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        return { success: false, error: error.message };
      }

      setUser(null);
      setProfile(null);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Sign out failed' };
    }
  };

  // Update profile
  const updateProfile = async (updates: Partial<Profile>): Promise<AuthResult> => {
    if (!user) {
      return { success: false, error: 'No authenticated user' };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      setProfile(data);
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message || 'Profile update failed' };
    }
  };

  // Refresh profile
  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  // Role helpers
  const isClient = () => profile?.role === 'client';
  const isExpert = () => profile?.role === 'expert';
  const isAdmin = () => profile?.role === 'admin';

  const value: AuthContextType = {
    user,
    profile,
    isAuthenticated: !!user,
    isLoading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    refreshProfile,
    isClient,
    isExpert,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: ('client' | 'expert' | 'admin')[]
) {
  return function ProtectedComponent(props: P) {
    const { isAuthenticated, isLoading, profile } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-black">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-black text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
            <p className="text-gray-400">Please sign in to access this page.</p>
          </div>
        </div>
      );
    }

    if (requiredRoles && profile && !requiredRoles.includes(profile.role)) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-black text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
            <p className="text-gray-400">You don't have permission to access this page.</p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

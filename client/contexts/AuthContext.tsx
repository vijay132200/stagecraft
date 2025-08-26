// Real Supabase Authentication Context with robust error handling
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient.js';
import { Profile, AuthResponse } from '../../shared/types';

interface AuthContextType {
  // Authentication state
  user: User | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Authentication methods (matching the names used in AuthHeader and AuthDialog)
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (userData: { name: string; email: string; password: string; role: string }) => Promise<AuthResponse>;
  logout: () => Promise<AuthResponse>;
  signInWithOAuth: (provider: string) => Promise<AuthResponse>;
  
  // Also provide the new names for consistency
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signUp: (email: string, password: string, metadata?: any) => Promise<AuthResponse>;
  signOut: () => Promise<AuthResponse>;
  
  // Profile management
  updateProfile: (updates: Partial<Profile>) => Promise<AuthResponse>;
  
  // Password management
  resetPassword: (email: string) => Promise<AuthResponse>;
  updatePassword: (newPassword: string) => Promise<AuthResponse>;
  
  // Role-based access
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isAdmin: () => boolean;
  isExpert: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('[AUTH] Initializing authentication...');
        
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('[AUTH] Error getting session:', error);
        } else if (session?.user) {
          console.log('[AUTH] Found existing session for:', session.user.email);
          setUser(session.user);
          await loadUserProfile(session.user.id);
        } else {
          console.log('[AUTH] No existing session found');
        }
      } catch (error) {
        console.error('[AUTH] Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[AUTH] Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
          await loadUserProfile(session.user.id);
          await updateLastLogin(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setUser(session.user);
        }
        
        setIsLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load user profile from database
  const loadUserProfile = async (userId: string) => {
    try {
      console.log('[AUTH] Loading profile for user:', userId);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') { // Not found error
          console.error('[AUTH] Error loading profile:', error);
        } else {
          console.log('[AUTH] Profile not found - may be created by trigger');
        }
        return;
      }

      console.log('[AUTH] Profile loaded:', data);
      setProfile(data);
    } catch (error) {
      console.error('[AUTH] Error loading user profile:', error);
    }
  };

  // Update last login timestamp
  const updateLastLogin = async (userId: string) => {
    try {
      await supabase
        .from('profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('id', userId);
      console.log('[AUTH] Updated last login for user:', userId);
    } catch (error) {
      console.error('[AUTH] Error updating last login:', error);
    }
  };

  // Sign up with automatic profile creation
  const signUpUser = async (email: string, password: string, metadata?: any) => {
    try {
      console.log('[AUTH] Starting sign up for:', email, 'with metadata:', metadata);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });

      console.log('[AUTH] Sign up response:', { data, error });

      if (error) {
        console.error('[AUTH] Sign up error:', error);
        return { success: false, error: error.message };
      }

      if (data.user && !data.user.email_confirmed_at) {
        console.log('[AUTH] User created but email confirmation required');
        return { 
          success: true, 
          data,
          message: 'Please check your email to confirm your account'
        };
      }

      console.log('[AUTH] User created successfully:', data.user?.email);
      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] Sign up exception:', error);
      return { success: false, error: error.message || 'Sign up failed' };
    }
  };

  // Sign in
  const signInUser = async (email: string, password: string) => {
    try {
      console.log('[AUTH] Starting sign in for:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      console.log('[AUTH] Sign in response:', { data, error });

      if (error) {
        console.error('[AUTH] Sign in error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] Sign in successful:', data.user?.email);
      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] Sign in exception:', error);
      return { success: false, error: error.message || 'Sign in failed' };
    }
  };

  // Sign out
  const signOutUser = async () => {
    try {
      console.log('[AUTH] Starting sign out');
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('[AUTH] Sign out error:', error);
        return { success: false, error: error.message };
      }

      setUser(null);
      setProfile(null);
      console.log('[AUTH] Sign out successful');
      return { success: true };
    } catch (error: any) {
      console.error('[AUTH] Sign out exception:', error);
      return { success: false, error: error.message || 'Sign out failed' };
    }
  };

  // Register method for AuthDialog
  const register = async (userData: { name: string; email: string; password: string; role: string }) => {
    console.log('[AUTH] Register called with:', userData);
    
    const result = await signUpUser(userData.email, userData.password, {
      full_name: userData.name,
      role: userData.role
    });
    
    console.log('[AUTH] Register result:', result);
    return result;
  };

  // Login method for AuthDialog
  const login = async (email: string, password: string) => {
    console.log('[AUTH] Login called for:', email);
    const result = await signInUser(email, password);
    console.log('[AUTH] Login result:', result);
    return result;
  };

  // Logout method for AuthHeader
  const logout = async () => {
    console.log('[AUTH] Logout called');
    const result = await signOutUser();
    console.log('[AUTH] Logout result:', result);
    return result;
  };

  // OAuth sign in
  const signInWithOAuth = async (provider: string) => {
    try {
      console.log('[AUTH] Starting OAuth sign in with:', provider);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider as any,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) {
        console.error('[AUTH] OAuth error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] OAuth started successfully');
      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] OAuth exception:', error);
      return { success: false, error: error.message || 'OAuth sign in failed' };
    }
  };

  // Update profile
  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) {
      return { success: false, error: 'No authenticated user' };
    }

    try {
      console.log('[AUTH] Updating profile for:', user.id, updates);
      
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        console.error('[AUTH] Profile update error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] Profile updated successfully:', data);
      setProfile(data);
      return { success: true, data };
    } catch (error: any) {
      console.error('[AUTH] Profile update exception:', error);
      return { success: false, error: error.message || 'Profile update failed' };
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      console.log('[AUTH] Resetting password for:', email);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      });

      if (error) {
        console.error('[AUTH] Password reset error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] Password reset email sent');
      return { success: true };
    } catch (error: any) {
      console.error('[AUTH] Password reset exception:', error);
      return { success: false, error: error.message || 'Password reset failed' };
    }
  };

  // Update password
  const updatePassword = async (newPassword: string) => {
    try {
      console.log('[AUTH] Updating password');
      
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.error('[AUTH] Password update error:', error);
        return { success: false, error: error.message };
      }

      console.log('[AUTH] Password updated successfully');
      return { success: true };
    } catch (error: any) {
      console.error('[AUTH] Password update exception:', error);
      return { success: false, error: error.message || 'Password update failed' };
    }
  };

  // Role-based access methods
  const hasRole = (role: string): boolean => {
    return profile?.role === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return profile ? roles.includes(profile.role) : false;
  };

  const isAdmin = (): boolean => {
    return hasRole('admin');
  };

  const isExpert = (): boolean => {
    return hasRole('expert');
  };

  const value: AuthContextType = {
    // State
    user,
    profile,
    isAuthenticated: !!user,
    isLoading,
    
    // Authentication methods (original names)
    login,
    register,
    logout,
    signInWithOAuth,
    
    // Authentication methods (new names)
    signIn: signInUser,
    signUp: signUpUser,
    signOut: signOutUser,
    
    // Profile management
    updateProfile,
    
    // Password management
    resetPassword,
    updatePassword,
    
    // Role-based access
    hasRole,
    hasAnyRole,
    isAdmin,
    isExpert
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: string[]
) {
  return function ProtectedComponent(props: P) {
    const { isAuthenticated, isLoading, hasAnyRole } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
            <p className="text-muted-foreground">Please sign in to access this page.</p>
          </div>
        </div>
      );
    }

    if (requiredRoles && !hasAnyRole(requiredRoles)) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to access this page.</p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

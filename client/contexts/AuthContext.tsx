// Comprehensive Authentication Context
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { authService, Profile, logActivity } from '../../shared/auth-system';
import { realtimeManager } from '../../shared/realtime-sync';

interface AuthContextType {
  // Authentication state
  user: User | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Authentication methods
  signUp: (email: string, password: string, metadata?: { full_name?: string }) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<any>;
  signInWithOAuth: (provider: 'google' | 'github' | 'discord') => Promise<any>;
  
  // Profile management
  updateProfile: (updates: Partial<Profile>) => Promise<any>;
  
  // Password management
  resetPassword: (email: string) => Promise<any>;
  updatePassword: (newPassword: string) => Promise<any>;
  
  // Role-based access
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isAdmin: () => boolean;
  isExpert: () => boolean;
  
  // Activity tracking
  logUserActivity: (action: string, metadata?: Record<string, any>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize authentication state
    const initializeAuth = async () => {
      try {
        // Check for existing session
        const { data: { session } } = await authService.supabaseClient.auth.getSession();
        
        if (session?.user) {
          setUser(session.user);
          // Profile will be loaded by the auth service
          await new Promise(resolve => setTimeout(resolve, 100)); // Allow auth service to load profile
          setProfile(authService.profile);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = authService.supabaseClient.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        
        setUser(session?.user ?? null);
        
        // Wait for auth service to update profile
        await new Promise(resolve => setTimeout(resolve, 100));
        setProfile(authService.profile);
        
        // Log authentication events
        if (event === 'SIGNED_IN' && session?.user) {
          await logActivity('user_signed_in', 'auth', session.user.id);
        } else if (event === 'SIGNED_OUT') {
          await logActivity('user_signed_out', 'auth');
        }
        
        setIsLoading(false);
      }
    );

    // Setup real-time profile updates
    let unsubscribeProfile: (() => void) | null = null;
    
    if (user) {
      unsubscribeProfile = realtimeManager.subscribeToTable(
        'profiles',
        (event) => {
          if (event.type === 'UPDATE' && event.record.id === user.id) {
            setProfile(event.record);
          }
        },
        `id=eq.${user.id}`
      );
    }

    return () => {
      subscription.unsubscribe();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, [user?.id]);

  // Sign up with metadata
  const signUp = async (email: string, password: string, metadata?: { full_name?: string }) => {
    setIsLoading(true);
    try {
      const result = await authService.signUp(email, password, metadata);
      if (result.user) {
        await logActivity('user_registered', 'auth', result.user.id, { email });
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in
  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await authService.signIn(email, password);
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    setIsLoading(true);
    try {
      const result = await authService.signOut();
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // OAuth sign in
  const signInWithOAuth = async (provider: 'google' | 'github' | 'discord') => {
    setIsLoading(true);
    try {
      const result = await authService.signInWithOAuth(provider);
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  // Update profile
  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      const result = await authService.updateProfile(updates);
      if (result.profile) {
        setProfile(result.profile);
        await logActivity('profile_updated', 'profile', updates);
      }
      return result;
    } catch (error) {
      console.error('Error updating profile:', error);
      return { profile: null, error };
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      const result = await authService.resetPassword(email);
      await logActivity('password_reset_requested', 'auth', { email });
      return result;
    } catch (error) {
      console.error('Error resetting password:', error);
      return { error };
    }
  };

  // Update password
  const updatePassword = async (newPassword: string) => {
    try {
      const result = await authService.updatePassword(newPassword);
      await logActivity('password_updated', 'auth');
      return result;
    } catch (error) {
      console.error('Error updating password:', error);
      return { error };
    }
  };

  // Role-based access methods
  const hasRole = (role: string): boolean => {
    return authService.hasRole(role);
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return authService.hasAnyRole(roles);
  };

  const isAdmin = (): boolean => {
    return authService.isAdmin();
  };

  const isExpert = (): boolean => {
    return authService.isExpert();
  };

  // Activity logging
  const logUserActivity = async (action: string, metadata: Record<string, any> = {}) => {
    await logActivity(action, 'user_action', user?.id, metadata);
  };

  const value: AuthContextType = {
    // State
    user,
    profile,
    isAuthenticated: !!user,
    isLoading,
    
    // Authentication methods
    signUp,
    signIn,
    signOut,
    signInWithOAuth,
    
    // Profile management
    updateProfile,
    
    // Password management
    resetPassword,
    updatePassword,
    
    // Role-based access
    hasRole,
    hasAnyRole,
    isAdmin,
    isExpert,
    
    // Activity tracking
    logUserActivity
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

// Custom hooks for specific roles
export function useAdminAuth() {
  const auth = useAuth();
  return {
    ...auth,
    isAdmin: auth.isAdmin(),
    requireAdmin: () => {
      if (!auth.isAdmin()) {
        throw new Error('Admin access required');
      }
    }
  };
}

export function useExpertAuth() {
  const auth = useAuth();
  return {
    ...auth,
    isExpert: auth.isExpert(),
    requireExpert: () => {
      if (!auth.isExpert()) {
        throw new Error('Expert access required');
      }
    }
  };
}

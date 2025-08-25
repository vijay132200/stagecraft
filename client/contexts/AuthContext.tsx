// Simplified Authentication Context
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  // Authentication state
  user: any | null;
  profile: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Authentication methods
  signUp: (email: string, password: string, metadata?: any) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<any>;
  signInWithOAuth: (provider: string) => Promise<any>;
  
  // Profile management
  updateProfile: (updates: any) => Promise<any>;
  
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
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Simplified mock implementations
  const signUp = async (email: string, password: string, metadata?: any) => {
    console.log('Mock signUp:', { email, password, metadata });
    return { user: { email }, error: null };
  };

  const signIn = async (email: string, password: string) => {
    console.log('Mock signIn:', { email, password });
    setUser({ email, id: '1' });
    setProfile({ email, role: 'user', full_name: 'Demo User' });
    return { user: { email, id: '1' }, session: {}, error: null };
  };

  const signOut = async () => {
    setUser(null);
    setProfile(null);
    return { error: null };
  };

  const signInWithOAuth = async (provider: string) => {
    console.log('Mock OAuth signIn:', provider);
    return { data: null, error: null };
  };

  const updateProfile = async (updates: any) => {
    setProfile(prev => ({ ...prev, ...updates }));
    return { profile: profile, error: null };
  };

  const resetPassword = async (email: string) => {
    console.log('Mock resetPassword:', email);
    return { error: null };
  };

  const updatePassword = async (newPassword: string) => {
    console.log('Mock updatePassword');
    return { error: null };
  };

  const hasRole = (role: string): boolean => {
    return profile?.role === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return profile ? roles.includes(profile.role) : false;
  };

  const isAdmin = (): boolean => {
    return profile?.role === 'admin';
  };

  const isExpert = (): boolean => {
    return profile?.role === 'expert';
  };

  const logUserActivity = async (action: string, metadata: Record<string, any> = {}) => {
    console.log('Mock logActivity:', { action, metadata });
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

// Simplified higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: string[]
) {
  return function ProtectedComponent(props: P) {
    const { isAuthenticated, isLoading, hasAnyRole } = useAuth();

    if (isLoading) {
      return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    if (!isAuthenticated) {
      return <div className="flex items-center justify-center min-h-screen">Please sign in</div>;
    }

    if (requiredRoles && !hasAnyRole(requiredRoles)) {
      return <div className="flex items-center justify-center min-h-screen">Access denied</div>;
    }

    return <Component {...props} />;
  };
}

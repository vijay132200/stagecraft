import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  AuthState,
  LoginCredentials,
  RegisterData,
  saveTokenToStorage,
  getTokenFromStorage,
  removeTokenFromStorage
} from '@shared/auth';
import {
  createUser,
  loginUser as dbLoginUser,
  getUserById
} from '@shared/completeDatabase';

interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = getTokenFromStorage();
        if (token) {
          const result = verifyToken(token);
          if (result.valid && result.user) {
            setAuthState({
              user: result.user,
              isAuthenticated: true,
              isLoading: false
            });
          } else {
            // Invalid token, remove it
            removeTokenFromStorage();
            setAuthState({
              user: null,
              isAuthenticated: false,
              isLoading: false
            });
          }
        } else {
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false
        });
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = loginUser(credentials);
      
      if (result.success && result.token && result.user) {
        saveTokenToStorage(result.token);
        setAuthState({
          user: result.user,
          isAuthenticated: true,
          isLoading: false
        });
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = registerUser(data);
      
      if (result.success) {
        // Auto-login after registration
        const loginResult = await login({ email: data.email, password: data.password });
        return loginResult;
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = () => {
    const token = getTokenFromStorage();
    if (token) {
      logoutUser(token);
      removeTokenFromStorage();
    }
    
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false
    });
  };

  const value: AuthContextValue = {
    ...authState,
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

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

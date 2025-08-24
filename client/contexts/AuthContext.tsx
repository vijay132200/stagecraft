import * as React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient.js";
import {
  signUpWithEmail,
  signInWithEmail,
  signOut,
  getCurrentUser,
  trackEvent,
  DatabaseUser,
} from "@shared/supabaseIntegration";

interface AuthContextValue {
  user: SupabaseUser | null;
  profile: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    email: string;
    password: string;
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<DatabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isAuthenticated = !!user;

  // Use refs for cleanup tracking
  const mountedRef = React.useRef(true);
  const subscriptionRef = React.useRef<any>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Safe state updater that checks if component is still mounted
  const safeSetState = React.useCallback((updater: () => void) => {
    if (mountedRef.current) {
      try {
        updater();
      } catch (error) {
        console.warn("State update failed:", error);
      }
    }
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setError(null);
        const result = await getCurrentUser();

        safeSetState(() => {
          if (result.success) {
            setUser(result.user);
            setProfile(result.profile);
          } else {
            setUser(null);
            setProfile(null);
            if (result.error && !result.error.includes("session")) {
              setError(result.error);
            }
          }
        });
      } catch (error: any) {
        console.warn("Auth initialization failed:", error);
        safeSetState(() => {
          setUser(null);
          setProfile(null);
          setError(error.message || "Authentication initialization failed");
        });
      } finally {
        safeSetState(() => {
          setIsLoading(false);
        });
      }
    };

    initializeAuth();

    // Listen for auth changes with improved error handling
    try {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!mountedRef.current) return; // Prevent operations after unmount

        try {
          setError(null); // Clear any previous errors

          if (event === "SIGNED_IN" && session?.user) {
            safeSetState(() => {
              setUser(session.user);
            });

            // Get user profile with improved error handling
            try {
              const { data: profile, error: profileError } = await supabase
                .from("users")
                .select("*")
                .eq("id", session.user.id)
                .single();

              safeSetState(() => {
                if (profileError) {
                  if (!profileError.message.includes("No rows")) {
                    console.warn("Profile fetch error:", profileError);
                    setError(`Profile fetch failed: ${profileError.message}`);
                  }
                  setProfile(null);
                } else {
                  setProfile(profile || null);
                }
              });
            } catch (profileError: any) {
              console.warn("Failed to fetch user profile:", profileError);
              safeSetState(() => {
                setProfile(null);
                setError("Failed to load user profile");
              });
            }

            // Track sign in (with safe error handling) - non-blocking
            trackEvent("user_signed_in", { userId: session.user.id }).catch(
              () => {
                // Silent fail for tracking
              },
            );
          } else if (event === "SIGNED_OUT") {
            safeSetState(() => {
              setUser(null);
              setProfile(null);
            });

            // Track sign out (with safe error handling) - non-blocking
            trackEvent("user_signed_out").catch(() => {
              // Silent fail for tracking
            });
          } else if (event === "TOKEN_REFRESHED") {
            // Handle token refresh
            console.log("Auth token refreshed");
          }
        } catch (error: any) {
          console.warn("Auth state change error:", error);
          safeSetState(() => {
            setError(
              `Authentication error: ${error.message || "Unknown error"}`,
            );
          });
        } finally {
          safeSetState(() => {
            setIsLoading(false);
          });
        }
      });

      subscriptionRef.current = subscription;
    } catch (error: any) {
      console.error("Failed to set up auth listener:", error);
      safeSetState(() => {
        setError("Failed to initialize authentication");
        setIsLoading(false);
      });
    }

    return () => {
      mountedRef.current = false; // Mark as unmounted

      // Clear any pending timeouts
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // Safely unsubscribe
      if (subscriptionRef.current) {
        try {
          subscriptionRef.current.unsubscribe();
        } catch (error) {
          console.warn("Failed to unsubscribe from auth changes:", error);
        }
        subscriptionRef.current = null;
      }
    };
  }, [safeSetState]);

  const login = async (
    email: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    if (!mountedRef.current) {
      return { success: false, error: "Component unmounted" };
    }

    try {
      safeSetState(() => {
        setIsLoading(true);
        setError(null);
      });

      const result = await signInWithEmail(email, password);

      if (!mountedRef.current) {
        return { success: false, error: "Operation cancelled" };
      }

      if (result.success && result.user) {
        safeSetState(() => {
          setUser(result.user);
          setProfile(result.profile);
        });

        // Track login - non-blocking
        trackEvent("user_login", { userId: result.user.id }).catch(() => {
          // Silent fail for tracking
        });

        return { success: true };
      } else {
        safeSetState(() => {
          setError(result.error || "Login failed");
        });
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      const errorMessage = error.message || "Login failed";
      safeSetState(() => {
        setError(errorMessage);
      });
      return { success: false, error: errorMessage };
    } finally {
      safeSetState(() => {
        setIsLoading(false);
      });
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    if (!mountedRef.current) {
      return { success: false, error: "Component unmounted" };
    }

    try {
      safeSetState(() => {
        setIsLoading(true);
        setError(null);
      });

      const result = await signUpWithEmail(data.email, data.password, {
        name: data.name,
        role: data.role,
        phone: data.phone,
      });

      if (!mountedRef.current) {
        return { success: false, error: "Operation cancelled" };
      }

      if (result.success && result.user) {
        safeSetState(() => {
          setUser(result.user);
          setProfile(result.profile);
        });

        // Track registration - non-blocking
        trackEvent("user_register", {
          userId: result.user.id,
          role: data.role,
        }).catch(() => {
          // Silent fail for tracking
        });

        if (result.needsEmailVerification) {
          return {
            success: true,
            error:
              "Please check your email to verify your account before signing in.",
          };
        }

        return { success: true };
      } else {
        safeSetState(() => {
          setError(result.error || "Registration failed");
        });
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      const errorMessage = error.message || "Registration failed";
      safeSetState(() => {
        setError(errorMessage);
      });
      return { success: false, error: errorMessage };
    } finally {
      safeSetState(() => {
        setIsLoading(false);
      });
    }
  };

  const logout = async () => {
    if (!mountedRef.current) {
      return;
    }

    try {
      safeSetState(() => {
        setIsLoading(true);
        setError(null);
      });

      await signOut();

      safeSetState(() => {
        setUser(null);
        setProfile(null);
      });

      // Track logout - non-blocking
      trackEvent("user_logout").catch(() => {
        // Silent fail for tracking
      });
    } catch (error: any) {
      console.error("Logout error:", error);
      safeSetState(() => {
        setError(error.message || "Logout failed");
      });
    } finally {
      safeSetState(() => {
        setIsLoading(false);
      });
    }
  };

  const clearError = React.useCallback(() => {
    safeSetState(() => {
      setError(null);
    });
  }, [safeSetState]);

  const value: AuthContextValue = {
    user,
    profile,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

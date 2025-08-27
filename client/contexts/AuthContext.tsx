import * as React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { supabase } from "../supabaseClientNew.js";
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
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<DatabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  // Debug logging
  console.log("🔐 AuthProvider mounted", { user: !!user, profile: !!profile, isLoading });

  // Check for existing session on mount
  useEffect(() => {
    let isMounted = true;
    let subscription: any = null;

    const initializeAuth = async () => {
      try {
        if (!isMounted) return;

        const result = await getCurrentUser();
        if (result.success && isMounted) {
          setUser(result.user);
          setProfile(result.profile);
        }
      } catch (error) {
        if (isMounted) {
          console.warn("Auth initialization failed:", error);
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

    // Listen for auth changes with proper cleanup
    try {
      const {
        data: { subscription: authSubscription },
      } = supabase.auth.onAuthStateChange(async (event, session) => {
        try {
          if (!isMounted) return;

          if (event === "SIGNED_IN" && session?.user) {
            if (isMounted) {
              setUser(session.user);

              // Get user profile with error handling
              try {
                const { data: profile, error } = await supabase
                  .from("users")
                  .select("*")
                  .eq("id", session.user.id)
                  .single();

                if (error && !error.message.includes("No rows")) {
                  console.warn("Profile fetch error:", error);
                }

                if (isMounted) {
                  setProfile(profile || null);
                }
              } catch (profileError) {
                console.warn("Failed to fetch user profile:", profileError);
                if (isMounted) {
                  setProfile(null);
                }
              }

              // Track sign in (with safe error handling) - non-blocking
              trackEvent("user_signed_in", { userId: session.user.id }).catch(
                () => {
                  // Silent fail for tracking
                },
              );
            }
          } else if (event === "SIGNED_OUT") {
            if (isMounted) {
              setUser(null);
              setProfile(null);
            }
            // Track sign out (with safe error handling) - non-blocking
            trackEvent("user_signed_out").catch(() => {
              // Silent fail for tracking
            });
          }
        } catch (error) {
          if (isMounted) {
            console.warn("Auth state change error:", error);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      });

      subscription = authSubscription;
    } catch (error) {
      console.warn("Failed to set up auth subscription:", error);
    }

    return () => {
      isMounted = false;
      if (subscription) {
        try {
          subscription.unsubscribe();
        } catch (error) {
          console.warn("Failed to unsubscribe from auth:", error);
        }
      }
    };
  }, []);

  const login = async (
    email: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const result = await signInWithEmail(email, password);

      if (result.success && result.user) {
        setUser(result.user);
        setProfile(result.profile);
        // Track login - non-blocking
        trackEvent("user_login", { userId: result.user.id }).catch(() => {
          // Silent fail for tracking
        });
        return { success: true };
      } else {
        return {
          success: false,
          error:
            typeof result.error === "string"
              ? result.error
              : result.error?.message ||
                JSON.stringify(result.error) ||
                "Login failed",
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error?.message || JSON.stringify(error) || "Login failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const result = await signUpWithEmail(data.email, data.password, {
        name: data.name,
        role: data.role,
        phone: data.phone,
      });

      if (result.success && result.user) {
        setUser(result.user);
        setProfile(result.profile);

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
        return {
          success: false,
          error:
            typeof result.error === "string"
              ? result.error
              : result.error?.message ||
                JSON.stringify(result.error) ||
                "Registration failed",
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error?.message || JSON.stringify(error) || "Registration failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);

      // Perform logout
      const result = await signOut();

      // Always clear local state regardless of signOut result
      setUser(null);
      setProfile(null);

      // Track logout - non-blocking
      trackEvent("user_logout").catch(() => {
        // Silent fail for tracking
      });

      if (!result.success) {
        console.warn("Logout warning:", result.error);
      }
    } catch (error) {
      console.warn("Logout error:", error);
      // Still clear local state even if logout fails
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextValue = {
    user,
    profile,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Check if we're in a development environment and provide a helpful error
    if (import.meta.env.DEV) {
      console.error("useAuth called outside AuthProvider. Component hierarchy:");
      console.error("Make sure AuthProvider wraps your component tree.");
    }
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

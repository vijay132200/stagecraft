// Comprehensive Supabase Authentication System
import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

// Database Types
export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: 'user' | 'expert' | 'admin';
  created_at: string;
  last_login?: string;
  updated_at: string;
}

export interface Content {
  id: string;
  title: string;
  description?: string;
  type: string;
  user_id: string;
  published_at: string;
  is_public: boolean;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  metadata: Record<string, any>;
  created_at: string;
}

// Supabase Client Configuration
export function createSupabaseClient(): SupabaseClient {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Please check your configuration.');
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce'
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  });
}

// Authentication Service
export class AuthService {
  private supabase: SupabaseClient;
  private currentUser: User | null = null;
  private currentProfile: Profile | null = null;

  constructor() {
    this.supabase = createSupabaseClient();
    this.initialize();
  }

  private async initialize() {
    // Get initial session
    const { data: { session } } = await this.supabase.auth.getSession();
    if (session?.user) {
      this.currentUser = session.user;
      await this.loadUserProfile();
    }

    // Listen for auth changes
    this.supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (session?.user) {
        this.currentUser = session.user;
        await this.loadUserProfile();
        
        // Update last login
        if (event === 'SIGNED_IN') {
          await this.updateLastLogin();
        }
      } else {
        this.currentUser = null;
        this.currentProfile = null;
      }
    });
  }

  // Sign Up with automatic profile creation
  async signUp(email: string, password: string, metadata?: { full_name?: string }) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });

      if (error) throw error;

      // Profile will be automatically created via database trigger
      return { user: data.user, error: null };
    } catch (error) {
      console.error('Sign up error:', error);
      return { user: null, error };
    }
  }

  // Sign In
  async signIn(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      return { user: data.user, session: data.session, error: null };
    } catch (error) {
      console.error('Sign in error:', error);
      return { user: null, session: null, error };
    }
  }

  // Sign Out
  async signOut() {
    try {
      const { error } = await this.supabase.auth.signOut();
      if (error) throw error;
      
      this.currentUser = null;
      this.currentProfile = null;
      return { error: null };
    } catch (error) {
      console.error('Sign out error:', error);
      return { error };
    }
  }

  // OAuth Sign In (Google, GitHub, etc.)
  async signInWithOAuth(provider: 'google' | 'github' | 'discord') {
    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('OAuth sign in error:', error);
      return { data: null, error };
    }
  }

  // Load user profile
  private async loadUserProfile() {
    if (!this.currentUser) return;

    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .eq('id', this.currentUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      this.currentProfile = data;
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  }

  // Update user profile
  async updateProfile(updates: Partial<Profile>) {
    if (!this.currentUser) throw new Error('No authenticated user');

    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .update(updates)
        .eq('id', this.currentUser.id)
        .select()
        .single();

      if (error) throw error;

      this.currentProfile = data;
      return { profile: data, error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { profile: null, error };
    }
  }

  // Update last login timestamp
  private async updateLastLogin() {
    if (!this.currentUser) return;

    try {
      await this.supabase
        .from('profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('id', this.currentUser.id);
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }

  // Password reset
  async resetPassword(email: string) {
    try {
      const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Password reset error:', error);
      return { error };
    }
  }

  // Update password
  async updatePassword(newPassword: string) {
    try {
      const { error } = await this.supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Password update error:', error);
      return { error };
    }
  }

  // Role-based access control
  hasRole(role: string): boolean {
    return this.currentProfile?.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    return this.currentProfile ? roles.includes(this.currentProfile.role) : false;
  }

  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  isExpert(): boolean {
    return this.hasRole('expert');
  }

  // Getters
  get user(): User | null {
    return this.currentUser;
  }

  get profile(): Profile | null {
    return this.currentProfile;
  }

  get isAuthenticated(): boolean {
    return !!this.currentUser;
  }

  get supabaseClient(): SupabaseClient {
    return this.supabase;
  }
}

// Singleton instance
export const authService = new AuthService();

// Auth context utilities
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await authService.supabaseClient.auth.getUser();
  return user;
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data: { session } } = await authService.supabaseClient.auth.getSession();
  return session;
}

// Activity logging utilities
export async function logActivity(
  action: string, 
  resourceType?: string, 
  resourceId?: string, 
  metadata: Record<string, any> = {}
) {
  if (!authService.isAuthenticated) return;

  try {
    await authService.supabaseClient
      .from('activity_logs')
      .insert({
        user_id: authService.user?.id,
        action,
        resource_type: resourceType,
        resource_id: resourceId,
        metadata
      });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}

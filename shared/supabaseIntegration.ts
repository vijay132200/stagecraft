import { supabase } from "../client/supabaseClient.js";
import type { User } from "@supabase/supabase-js";
import {
  isValidUUID,
  sanitizeSearchString,
  getDatabaseErrorMessage,
} from "./validation";

// Enhanced Supabase Types
export interface DatabaseUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "expert" | "client";
  status: "active" | "pending" | "suspended" | "rejected";
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseExpert {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  bio: string;
  field_of_expertise: string;
  topics: string[];
  experience_years: number;
  fees_min: number;
  fees_max: number;
  location: string;
  availability: "available" | "busy" | "unavailable";
  availability_start?: string;
  availability_end?: string;
  status: "pending" | "approved" | "rejected";
  avatar?: string;
  social_links?: { platform: string; url: string }[];
  languages?: string[];
  created_at: string;
  updated_at: string;
}

export interface DatabaseBooking {
  id: string;
  client_id: string;
  expert_id: string;
  client_name: string;
  client_email: string;
  client_phone?: string;
  organization?: string;
  event_type: string;
  event_date?: string;
  duration_hours?: number;
  audience_size?: number;
  budget_range?: string;
  message: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
}

// Authentication Functions
export async function signUpWithEmail(
  email: string,
  password: string,
  userData: {
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  },
) {
  try {
    // Create auth user first
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: userData.name,
          role: userData.role,
        },
      },
    });

    if (authError) {
      console.error("Auth signup error:", authError);
      throw authError;
    }

    if (authData.user) {
      // Wait a brief moment for auth to complete
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Create user record in our users table with proper error handling
      const { data: userRecord, error: userError } = await supabase
        .from("users")
        .insert([
          {
            id: authData.user.id,
            email: authData.user.email || email,
            name: userData.name,
            role: userData.role,
            phone: userData.phone || null,
            status: userData.role === "expert" ? "pending" : "active",
          },
        ])
        .select()
        .single();

      if (userError) {
        console.error("User profile creation error:", userError);
        // If it's a RLS error, provide more helpful message
        if (userError.message.includes("row level security")) {
          throw new Error(
            "Database permission error. Please ensure RLS policies are correctly configured.",
          );
        }
        throw userError;
      }

      return {
        success: true,
        user: authData.user,
        profile: userRecord,
        needsEmailVerification: !authData.user.email_confirmed_at,
      };
    }

    return { success: false, error: "Failed to create user" };
  } catch (error: any) {
    console.error("Sign up error:", error);
    return {
      success: false,
      error: error.message || "Registration failed. Please try again.",
    };
  }
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.user) {
      // Get user profile from our users table
      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profileError) {
        console.error("Profile fetch error:", profileError);
      }

      return {
        success: true,
        user: data.user,
        profile: profile || null,
        session: data.session,
      };
    }

    return { success: false, error: "Login failed" };
  } catch (error: any) {
    console.error("Sign in error:", error);
    return { success: false, error: error.message };
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error("Sign out error:", error);
    return { success: false, error: error.message };
  }
}

export async function getCurrentUser() {
  try {
    // First check if we have a session
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      // No session, return null user gracefully
      return { success: true, user: null, profile: null };
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      // Handle auth errors gracefully
      if (error.message.includes("Auth session missing")) {
        return { success: true, user: null, profile: null };
      }
      throw error;
    }

    if (user) {
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError && !profileError.message.includes("No rows")) {
        console.warn("Profile fetch error:", profileError);
      }

      return {
        success: true,
        user,
        profile: profile || null,
      };
    }

    return { success: true, user: null, profile: null };
  } catch (error: any) {
    console.error("Get current user error:", error);
    // Always return success to prevent auth loops
    return { success: true, user: null, profile: null };
  }
}

// Expert Management Functions
export async function createExpertProfile(
  expertData: Omit<DatabaseExpert, "id" | "created_at" | "updated_at">,
) {
  try {
    const { data, error } = await supabase
      .from("experts")
      .insert([expertData])
      .select()
      .single();

    if (error) throw error;
    return { success: true, expert: data };
  } catch (error: any) {
    console.error("Create expert error:", error);
    return { success: false, error: error.message };
  }
}

export async function getExperts(filters?: {
  status?: string;
  field?: string;
  location?: string;
  search?: string;
}) {
  try {
    let query = supabase.from("experts").select("*");

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }

    if (filters?.field && filters.field !== "all") {
      query = query.eq("field_of_expertise", filters.field);
    }

    if (filters?.location && filters.location !== "all") {
      query = query.ilike("location", `%${filters.location}%`);
    }

    if (filters?.search) {
      // Use safer search approach to avoid JSON parsing errors
      const searchTerm = sanitizeSearchString(filters.search);
      if (searchTerm) {
        query = query.or(
          `name.ilike.%${searchTerm}%,bio.ilike.%${searchTerm}%`,
        );
      }
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) throw error;
    return { success: true, experts: data || [] };
  } catch (error: any) {
    console.error("Get experts error:", error);
    return {
      success: false,
      error: getDatabaseErrorMessage(error),
    };
  }
}

export async function getExpertById(id: string) {
  try {
    // Validate UUID format
    if (!isValidUUID(id)) {
      return { success: false, error: "Invalid expert ID format" };
    }

    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Get expert error:", error);
      throw error;
    }

    return { success: true, expert: data };
  } catch (error: any) {
    console.error("Get expert error:", error);
    return {
      success: false,
      error: getDatabaseErrorMessage(error),
    };
  }
}

export async function updateExpertStatus(
  expertId: string,
  status: "pending" | "approved" | "rejected",
) {
  try {
    const { data, error } = await supabase
      .from("experts")
      .update({ status })
      .eq("id", expertId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, expert: data };
  } catch (error: any) {
    console.error("Update expert status error:", error);
    return { success: false, error: error.message };
  }
}

// Booking Management Functions
export async function createBooking(
  bookingData: Omit<DatabaseBooking, "id" | "created_at" | "updated_at">,
) {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert([bookingData])
      .select()
      .single();

    if (error) throw error;
    return { success: true, booking: data };
  } catch (error: any) {
    console.error("Create booking error:", error);
    return {
      success: false,
      error: getDatabaseErrorMessage(error),
    };
  }
}

export async function getBookings(userId?: string, userRole?: string) {
  try {
    let query = supabase.from("bookings").select(`
        *,
        expert:experts!expert_id(name, email, avatar)
      `);

    if (userId && userRole === "expert") {
      // Get bookings for this expert
      query = query.eq("expert_id", userId);
    } else if (userId && userRole === "client") {
      // Get bookings made by this client
      query = query.eq("client_id", userId);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) throw error;
    return { success: true, bookings: data || [] };
  } catch (error: any) {
    console.error("Get bookings error:", error);
    return { success: false, error: error.message };
  }
}

// User Management Functions
export async function getUsers() {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { success: true, users: data || [] };
  } catch (error: any) {
    console.error("Get users error:", error);
    return { success: false, error: error.message };
  }
}

export async function updateUser(
  userId: string,
  updates: Partial<DatabaseUser>,
) {
  try {
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, user: data };
  } catch (error: any) {
    console.error("Update user error:", error);
    return { success: false, error: error.message };
  }
}

// Analytics Functions
export async function trackEvent(
  eventType: string,
  metadata?: any,
  userId?: string,
) {
  try {
    // Silently fail if we're in server environment or analytics table doesn't exist
    if (typeof window === "undefined") {
      return { success: true }; // Server-side, skip tracking
    }

    const { error } = await supabase.from("analytics").insert([
      {
        event_type: eventType,
        user_id: userId || null,
        metadata: metadata || {},
        ip_address: null, // Will be set by database trigger if needed
        user_agent:
          typeof navigator !== "undefined" ? navigator.userAgent : "Unknown",
      },
    ]);

    if (error) {
      // Handle common errors gracefully
      if (error.message.includes('relation "analytics" does not exist')) {
        console.warn(
          "Analytics table not found - skipping event tracking. Run database schema to enable analytics.",
        );
        return { success: true }; // Don't fail the app for missing analytics
      }

      if (error.message.includes("permission denied")) {
        console.warn(
          "No permission to insert analytics - skipping event tracking.",
        );
        return { success: true }; // Don't fail the app for permission issues
      }

      throw error;
    }

    return { success: true };
  } catch (error: any) {
    // Improved error logging
    console.warn("Track event failed:", {
      eventType,
      error: error.message || String(error),
      code: error.code,
      details: error.details,
    });

    // Always return success to prevent tracking errors from breaking the app
    return { success: true };
  }
}

export async function getAnalytics() {
  try {
    // Get total counts
    const [usersCount, expertsCount, bookingsCount] = await Promise.all([
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase.from("experts").select("*", { count: "exact", head: true }),
      supabase.from("bookings").select("*", { count: "exact", head: true }),
    ]);

    const analytics = {
      totalUsers: usersCount.count || 0,
      totalExperts: expertsCount.count || 0,
      totalBookings: bookingsCount.count || 0,
      pendingApprovals: 0,
      monthlyRevenue: 0,
      lastUpdated: new Date().toISOString(),
    };

    // Get pending experts count
    const { count: pendingCount } = await supabase
      .from("experts")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");

    analytics.pendingApprovals = pendingCount || 0;

    return { success: true, analytics };
  } catch (error: any) {
    console.error("Get analytics error:", error);
    return { success: false, error: error.message };
  }
}

// Database initialization
export async function initializeDatabase() {
  try {
    console.log("🔍 Checking Supabase connection...");

    // Test basic connection first
    try {
      const { error: connectionError } = await supabase.auth.getSession();
      if (connectionError && !connectionError.message.includes("session")) {
        throw connectionError;
      }
    } catch (connError: any) {
      console.error("❌ Supabase connection failed:", connError);
      return {
        success: false,
        error: "Failed to connect to Supabase. Please check your credentials.",
        details: connError.message,
      };
    }

    // Test if database tables exist
    const { data, error } = await supabase
      .from("users")
      .select("count")
      .limit(1);

    if (error) {
      if (error.message.includes('relation "users" does not exist')) {
        console.warn(
          "⚠️  Database tables not found. Please run the schema.sql file in your Supabase SQL Editor.",
        );
        return {
          success: false,
          error:
            "Database tables not found. Please run the schema.sql file in your Supabase SQL Editor.",
          details: "Tables need to be created",
        };
      } else {
        console.error("❌ Database error:", error);
        return {
          success: false,
          error: "Database connection error: " + error.message,
          details: error.message,
        };
      }
    }

    console.log("✅ Database connection successful!");

    // Track initialization (safe)
    trackEvent("database_initialized").catch(() => {
      console.warn(
        "⚠️  Analytics tracking not available - this is normal if analytics table is not set up yet",
      );
    });

    return { success: true };
  } catch (error: any) {
    console.error("❌ Database initialization error:", error);
    return {
      success: false,
      error:
        "Database initialization failed: " + (error.message || String(error)),
      details: error.message || String(error),
    };
  }
}

// Real-time subscriptions
export function subscribeToExperts(callback: (payload: any) => void) {
  return supabase
    .channel("experts_changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "experts" },
      callback,
    )
    .subscribe();
}

export function subscribeToBookings(callback: (payload: any) => void) {
  return supabase
    .channel("bookings_changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "bookings" },
      callback,
    )
    .subscribe();
}

import { supabase } from "../client/supabaseClientNew.js";

// Database Types
export interface SupabaseUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "expert" | "client";
  status: "active" | "pending" | "suspended" | "rejected";
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseExpert {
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

export interface SupabaseBooking {
  id: string;
  client_id: string;
  expert_id: string;
  event_type: string;
  event_date: string;
  duration_hours: number;
  audience_size?: number;
  budget_range?: string;
  message: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
}

// User Management Functions
export async function createSupabaseUser(
  userData: Omit<SupabaseUser, "id" | "created_at" | "updated_at">,
) {
  try {
    const { data, error } = await supabase
      .from("users")
      .insert([
        {
          ...userData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return { success: true, user: data[0] };
  } catch (error) {
    console.error("Error creating user:", error);
    return { success: false, error: error.message };
  }
}

export async function getSupabaseUsers() {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { success: true, users: data };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { success: false, error: error.message };
  }
}

// Expert Management Functions
export async function createSupabaseExpert(
  expertData: Omit<SupabaseExpert, "id" | "created_at" | "updated_at">,
) {
  try {
    const { data, error } = await supabase
      .from("experts")
      .insert([
        {
          ...expertData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return { success: true, expert: data[0] };
  } catch (error) {
    console.error("Error creating expert:", error);
    return { success: false, error: error.message };
  }
}

export async function getSupabaseExperts(status?: string) {
  try {
    let query = supabase
      .from("experts")
      .select("*")
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { success: true, experts: data };
  } catch (error) {
    console.error("Error fetching experts:", error);
    return { success: false, error: error.message };
  }
}

export async function updateSupabaseExpertStatus(
  expertId: string,
  status: "pending" | "approved" | "rejected",
) {
  try {
    const { data, error } = await supabase
      .from("experts")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", expertId)
      .select();

    if (error) throw error;
    return { success: true, expert: data[0] };
  } catch (error) {
    console.error("Error updating expert status:", error);
    return { success: false, error: error.message };
  }
}

// Search Functions
export async function searchSupabaseExperts(
  query: string,
  field?: string,
  location?: string,
) {
  try {
    let supabaseQuery = supabase
      .from("experts")
      .select("*")
      .eq("status", "approved");

    if (query) {
      supabaseQuery = supabaseQuery.or(
        `name.ilike.%${query}%,bio.ilike.%${query}%,topics.cs.{${query}}`,
      );
    }

    if (field && field !== "all") {
      supabaseQuery = supabaseQuery.eq("field_of_expertise", field);
    }

    if (location && location !== "all") {
      supabaseQuery = supabaseQuery.ilike("location", `%${location}%`);
    }

    const { data, error } = await supabaseQuery.order("created_at", {
      ascending: false,
    });

    if (error) throw error;
    return { success: true, experts: data };
  } catch (error) {
    console.error("Error searching experts:", error);
    return { success: false, error: error.message };
  }
}

// Booking Functions
export async function createSupabaseBooking(
  bookingData: Omit<SupabaseBooking, "id" | "created_at" | "updated_at">,
) {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert([
        {
          ...bookingData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return { success: true, booking: data[0] };
  } catch (error) {
    console.error("Error creating booking:", error);
    return { success: false, error: error.message };
  }
}

export async function getSupabaseBookings() {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select(
        `
        *,
        client:users!client_id(name, email),
        expert:experts!expert_id(name, email)
      `,
      )
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { success: true, bookings: data };
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return { success: false, error: error.message };
  }
}

// Database initialization
export async function initializeSupabaseDatabase() {
  try {
    console.log("Initializing Supabase database...");

    // Test connection
    const { data, error } = await supabase
      .from("users")
      .select("count")
      .limit(1);

    if (error) {
      console.error("Supabase connection error:", error);
      return { success: false, error: "Failed to connect to Supabase" };
    }

    console.log("Supabase database connected successfully!");
    return { success: true };
  } catch (error) {
    console.error("Error initializing Supabase:", error);
    return { success: false, error: error.message };
  }
}

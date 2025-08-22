// Supabase Database Service for STAGECRAFT platform
import { supabase, type Database } from "../client/lib/supabase";

export type User = Database["public"]["Tables"]["users"]["Row"];
export type Expert = Database["public"]["Tables"]["experts"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];

// Auth Functions
export async function signUpUser(userData: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: "expert" | "client";
}): Promise<{ success: boolean; user?: any; error?: string }> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          name: userData.name,
          phone: userData.phone,
          role: userData.role,
        },
      },
    });

    if (authError) {
      return { success: false, error: authError.message };
    }

    if (!authData.user) {
      return { success: false, error: "Failed to create user" };
    }

    // Update the user record with additional info
    const { error: updateError } = await supabase
      .from("users")
      .update({
        name: userData.name,
        phone: userData.phone,
        role: userData.role,
        status: userData.role === "expert" ? "pending" : "active",
      })
      .eq("id", authData.user.id);

    if (updateError) {
      console.error("Error updating user profile:", updateError);
    }

    return { success: true, user: authData.user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function signInUser(credentials: {
  email: string;
  password: string;
}): Promise<{ success: boolean; user?: any; error?: string }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Update last login
    await supabase
      .from("users")
      .update({ last_login: new Date().toISOString() })
      .eq("id", data.user.id);

    return { success: true, user: data.user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function signOutUser(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: userData } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    return userData;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

// User Management
export async function getAllUsers(): Promise<User[]> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching users:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching user:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
}

// Expert Management
export async function createExpertProfile(
  expertData: Database["public"]["Tables"]["experts"]["Insert"],
): Promise<{ success: boolean; expert?: Expert; error?: string }> {
  try {
    const { data, error } = await supabase
      .from("experts")
      .insert(expertData)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, expert: data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function getAllExperts(): Promise<Expert[]> {
  try {
    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching experts:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching experts:", error);
    return [];
  }
}

export async function getPendingExperts(): Promise<Expert[]> {
  try {
    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching pending experts:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching pending experts:", error);
    return [];
  }
}

export async function getExpertById(id: string): Promise<Expert | null> {
  try {
    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching expert:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error fetching expert:", error);
    return null;
  }
}

export async function updateExpertStatus(
  expertId: string,
  status: Expert["status"],
  approvedBy?: string,
): Promise<{ success: boolean; expert?: Expert; error?: string }> {
  try {
    const updateData: Database["public"]["Tables"]["experts"]["Update"] = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === "approved") {
      updateData.approved_at = new Date().toISOString();
      updateData.approved_by = approvedBy;
    }

    const { data, error } = await supabase
      .from("experts")
      .update(updateData)
      .eq("id", expertId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // Update the corresponding user status
    await supabase
      .from("users")
      .update({ status: status === "approved" ? "active" : status })
      .eq("id", data.user_id);

    return { success: true, expert: data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function searchExperts(
  query?: string,
  field?: string,
  location?: string,
): Promise<Expert[]> {
  try {
    let queryBuilder = supabase
      .from("experts")
      .select("*")
      .eq("status", "approved");

    if (query) {
      queryBuilder = queryBuilder.or(
        `name.ilike.%${query}%,bio.ilike.%${query}%`,
      );
    }

    if (field && field !== "all") {
      queryBuilder = queryBuilder.eq("field_of_expertise", field);
    }

    if (location) {
      queryBuilder = queryBuilder.ilike("location", `%${location}%`);
    }

    const { data, error } = await queryBuilder.order("created_at", {
      ascending: false,
    });

    if (error) {
      console.error("Error searching experts:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error searching experts:", error);
    return [];
  }
}

// Booking Management
export async function createBooking(
  bookingData: Database["public"]["Tables"]["bookings"]["Insert"],
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert(bookingData)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, booking: data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function getAllBookings(): Promise<Booking[]> {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching bookings:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return [];
  }
}

export async function getBookingById(id: string): Promise<Booking | null> {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching booking:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error fetching booking:", error);
    return null;
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: Booking["status"],
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  try {
    const updateData: Database["public"]["Tables"]["bookings"]["Update"] = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === "confirmed") {
      updateData.confirmed_at = new Date().toISOString();
    } else if (status === "completed") {
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("bookings")
      .update(updateData)
      .eq("id", bookingId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // Update expert total bookings if completed
    if (status === "completed") {
      await supabase.rpc("increment_expert_bookings", {
        expert_id: data.expert_id,
      });
    }

    return { success: true, booking: data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

// Analytics
export async function getPlatformAnalytics() {
  try {
    const [usersResult, expertsResult, bookingsResult] = await Promise.all([
      supabase.from("users").select("*", { count: "exact" }),
      supabase.from("experts").select("*", { count: "exact" }),
      supabase.from("bookings").select("*", { count: "exact" }),
    ]);

    const totalUsers = usersResult.count || 0;
    const experts = expertsResult.data || [];
    const bookings = bookingsResult.data || [];

    const totalExperts = experts.filter((e) => e.status === "approved").length;
    const pendingExperts = experts.filter((e) => e.status === "pending").length;
    const totalClients = totalUsers - experts.length;

    const completedBookings = bookings.filter((b) => b.status === "completed");
    const totalRevenue = completedBookings.reduce(
      (sum, b) => sum + b.agreed_fee,
      0,
    );

    const thisMonth = new Date();
    thisMonth.setDate(1);
    const monthlyBookings = completedBookings.filter(
      (b) => new Date(b.completed_at || b.created_at) >= thisMonth,
    );
    const monthlyRevenue = monthlyBookings.reduce(
      (sum, b) => sum + b.agreed_fee,
      0,
    );

    const today = new Date().toDateString();
    const todayUsers =
      usersResult.data?.filter(
        (u) => new Date(u.created_at).toDateString() === today,
      ).length || 0;

    return {
      totalUsers,
      totalExperts,
      totalClients,
      pendingApprovals: pendingExperts,
      approvedExperts: totalExperts,
      totalBookings: bookings.length,
      completedBookings: completedBookings.length,
      totalRevenue,
      monthlyRevenue,
      averageRating: 4.5, // Calculate from reviews when implemented
      totalReviews: 0, // From reviews table when implemented
      activeUsers: totalUsers, // Improve this calculation
      newRegistrations: {
        today: todayUsers,
        thisWeek: todayUsers, // Improve this calculation
        thisMonth: todayUsers, // Improve this calculation
      },
      bookingStats: {
        pending: bookings.filter((b) => b.status === "pending").length,
        confirmed: bookings.filter((b) => b.status === "confirmed").length,
        completed: completedBookings.length,
        cancelled: bookings.filter((b) => b.status === "cancelled").length,
      },
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error getting platform analytics:", error);
    return {
      totalUsers: 0,
      totalExperts: 0,
      totalClients: 0,
      pendingApprovals: 0,
      approvedExperts: 0,
      totalBookings: 0,
      completedBookings: 0,
      totalRevenue: 0,
      monthlyRevenue: 0,
      averageRating: 0,
      totalReviews: 0,
      activeUsers: 0,
      newRegistrations: { today: 0, thisWeek: 0, thisMonth: 0 },
      bookingStats: { pending: 0, confirmed: 0, completed: 0, cancelled: 0 },
      lastUpdated: new Date().toISOString(),
    };
  }
}

// Initialize sample data (run once)
export async function initializeSampleData() {
  try {
    // Check if sample experts already exist
    const { count } = await supabase
      .from("experts")
      .select("*", { count: "exact", head: true });

    if (count && count > 0) {
      console.log("Sample data already exists");
      return;
    }

    // Create sample users and experts
    const sampleExperts = [
      {
        name: "Dr. Priya Sharma",
        email: "priya.sharma@example.com",
        phone: "+91 9876543210",
        location: "Mumbai, Maharashtra",
        bio: "AI researcher with 10+ years of experience in machine learning and data science. I specialize in practical AI applications for business and have helped over 100 companies implement AI solutions.",
        field_of_expertise: "technology",
        experience_years: 12,
        fees_min: 50000,
        fees_max: 200000,
        topics: [
          "Artificial Intelligence",
          "Machine Learning",
          "Data Science",
          "Python Programming",
        ],
        languages: ["English", "Hindi", "Marathi"],
        social_links: [
          { platform: "LinkedIn", url: "https://linkedin.com/in/priyasharma" },
          { platform: "Twitter", url: "https://twitter.com/priyasharma_ai" },
        ],
      },
      {
        name: "Rajesh Kumar",
        email: "rajesh.kumar@example.com",
        phone: "+91 9876543211",
        location: "Delhi, India",
        bio: "Motivational speaker and life coach with 8 years of experience. I help individuals and teams unlock their potential and achieve their goals through proven methodologies.",
        field_of_expertise: "business",
        experience_years: 8,
        fees_min: 30000,
        fees_max: 150000,
        topics: [
          "Leadership",
          "Team Management",
          "Personal Development",
          "Goal Setting",
        ],
        languages: ["English", "Hindi"],
        social_links: [
          { platform: "LinkedIn", url: "https://linkedin.com/in/rajeshkumar" },
          { platform: "Website", url: "https://rajeshkumar.com" },
        ],
      },
    ];

    for (const expertData of sampleExperts) {
      // First create/signup the user
      const { data: userData } = await supabase.auth.admin.createUser({
        email: expertData.email,
        password: "SamplePassword123!",
        email_confirm: true,
        user_metadata: {
          name: expertData.name,
          role: "expert",
        },
      });

      if (userData.user) {
        // Create the expert profile
        await createExpertProfile({
          user_id: userData.user.id,
          ...expertData,
          status: "approved", // Pre-approve sample experts
        });
      }
    }

    console.log("Sample data initialized successfully");
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}

// Database connection test
export async function testConnection(): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("count", { count: "exact", head: true });
    return !error;
  } catch (error) {
    console.error("Database connection test failed:", error);
    return false;
  }
}
